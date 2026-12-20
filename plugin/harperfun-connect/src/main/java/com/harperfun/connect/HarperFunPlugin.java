package com.harperfun.connect;

import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import org.bukkit.Bukkit;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.entity.Player;
import org.bukkit.plugin.java.JavaPlugin;
import org.bukkit.scheduler.BukkitTask;

public final class HarperFunPlugin extends JavaPlugin implements CommandExecutor {
    private HarperApi api;
    private BukkitTask pollTask;
    private BukkitTask heartbeatTask;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        api = new HarperApi(
            getConfig().getString("api_base", "https://api.harperfun.com"),
            getConfig().getString("key_id", ""),
            getConfig().getString("secret", "")
        );
        if (getCommand("link") != null) {
            getCommand("link").setExecutor(this);
        }

        long poll = Math.max(1, getConfig().getInt("delivery_poll_seconds", 5)) * 20L;
        pollTask = Bukkit.getScheduler().runTaskTimerAsynchronously(this, this::pollDeliveries, 20L, poll);

        long heartbeat = Math.max(10, getConfig().getInt("heartbeat_seconds", 30)) * 20L;
        heartbeatTask = Bukkit.getScheduler().runTaskTimerAsynchronously(this, this::heartbeat, 20L, heartbeat);
        getLogger().info("HarperFunConnect enabled");
    }

    @Override
    public void onDisable() {
        if (pollTask != null) pollTask.cancel();
        if (heartbeatTask != null) heartbeatTask.cancel();
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!(sender instanceof Player player)) {
            sender.sendMessage("Only players can use /link.");
            return true;
        }
        if (!isAuthenticated(player)) {
            player.sendMessage("§cYou must log in before linking your account.");
            return true;
        }
        try {
            JsonObject body = new JsonObject();
            body.addProperty("uuid", player.getUniqueId().toString());
            body.addProperty("username", player.getName());
            body.addProperty("authenticated", true);
            JsonObject result = api.post("/api/server/link/token", body);
            player.sendMessage("§6Link token: §f" + result.get("token").getAsString());
            player.sendMessage("§7Valid for " + result.get("expires_in").getAsInt() + " seconds.");
        } catch (Exception e) {
            getLogger().warning("Could not issue link token: " + e.getMessage());
            player.sendMessage("§cCould not create a link token. Try again later.");
        }
        return true;
    }

    private boolean isAuthenticated(Player player) {
        try {
            Class<?> authApi = Class.forName("fr.xephi.authme.api.v3.AuthMeApi");
            Object instance = authApi.getMethod("getInstance").invoke(null);
            return (boolean) authApi.getMethod("isAuthenticated", Player.class).invoke(instance, player);
        } catch (ClassNotFoundException e) {
            return true;
        } catch (Exception e) {
            getLogger().warning("AuthMe check failed: " + e.getMessage());
            return false;
        }
    }

    private void heartbeat() {
        try {
            JsonObject body = new JsonObject();
            body.addProperty("online", Bukkit.getOnlinePlayers().size());
            body.addProperty("max_players", Bukkit.getMaxPlayers());
            body.addProperty("plugin_version", getDescription().getVersion());
            api.post("/api/server/heartbeat", body);
        } catch (Exception e) {
            getLogger().warning("Heartbeat failed: " + e.getMessage());
        }
    }

    private void pollDeliveries() {
        try {
            JsonObject response = api.get("/api/server/deliveries");
            JsonArray jobs = response.getAsJsonArray("deliveries");
            for (int i = 0; i < jobs.size(); i++) {
                JsonObject job = jobs.get(i).getAsJsonObject();
                processDelivery(job);
            }
        } catch (Exception e) {
            getLogger().warning("Delivery poll failed: " + e.getMessage());
        }
    }

    private void processDelivery(JsonObject job) {
        int id = job.get("id").getAsInt();
        String uuid = job.get("minecraft_uuid").getAsString();
        String type = job.get("delivery_type").getAsString();
        JsonObject config = job.getAsJsonObject("delivery_config");
        Player player = Bukkit.getPlayer(java.util.UUID.fromString(uuid));
        if (player == null) {
            ack(id, "offline", null);
            return;
        }

        try {
            String command = buildCommand(type, config, player);
            if (command == null) throw new IllegalArgumentException("Unsupported delivery type");
            Bukkit.getScheduler().runTask(this, () -> {
                try {
                    boolean dispatched = Bukkit.dispatchCommand(Bukkit.getConsoleSender(), command);
                    if (!dispatched) {
                        throw new IllegalStateException("Server rejected delivery command");
                    }
                    Bukkit.getScheduler().runTaskAsynchronously(this, () -> ack(id, "delivered", null));
                } catch (Exception e) {
                    Bukkit.getScheduler().runTaskAsynchronously(this, () -> ack(id, "failed", e.getMessage()));
                }
            });
        } catch (Exception e) {
            ack(id, "failed", e.getMessage());
        }
    }

    private String buildCommand(String type, JsonObject config, Player player) {
        switch (type) {
            case "luckperms_rank":
                String group = config.get("group").getAsString();
                if (config.has("duration_days")) {
                    return "lp user " + player.getUniqueId() + " parent addtemp " + group
                        + " " + config.get("duration_days").getAsInt() + "d";
                }
                return "lp user " + player.getUniqueId() + " parent add " + group;
            case "coin":
                String currency = config.get("currency").getAsString();
                int amount = config.has("quantity")
                    ? config.get("amount").getAsInt() * config.get("quantity").getAsInt()
                    : config.get("amount").getAsInt();
                if ("coin".equalsIgnoreCase(currency)) {
                    return "eco give " + player.getName() + " " + amount;
                }
                return null;
            case "mmoitems":
                return "mi give " + config.get("item_type").getAsString()
                    + " " + config.get("item_id").getAsString()
                    + " " + (config.has("quantity") ? config.get("quantity").getAsInt() : config.get("amount").getAsInt())
                    + " " + player.getName();
            default:
                return null;
        }
    }

    private void ack(int id, String result, String error) {
        try {
            JsonObject body = new JsonObject();
            body.addProperty("result", result);
            if (error != null) body.addProperty("error", error);
            api.post("/api/server/deliveries/" + id + "/ack", body);
        } catch (Exception e) {
            getLogger().warning("Could not acknowledge delivery #" + id + ": " + e.getMessage());
        }
    }
}
