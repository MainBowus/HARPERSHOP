package com.harperfun.connect;

import com.google.gson.Gson;
import com.google.gson.JsonObject;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public final class HarperApi {
    private final String base;
    private final String keyId;
    private final String secret;
    private final HttpClient http = HttpClient.newHttpClient();
    private final Gson gson = new Gson();

    public HarperApi(String base, String keyId, String secret) {
        this.base = base.replaceAll("/+$", "");
        this.keyId = keyId;
        this.secret = secret;
    }

    public JsonObject get(String path) throws Exception {
        return send("GET", path, null);
    }

    public JsonObject post(String path, JsonObject body) throws Exception {
        return send("POST", path, body);
    }

    private JsonObject send(String method, String path, JsonObject body) throws Exception {
        String raw = body == null ? "" : gson.toJson(body);
        String timestamp = Long.toString(Instant.now().getEpochSecond());
        String nonce = java.util.UUID.randomUUID().toString().replace("-", "");
        String bodyHash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8)));
        String payload = timestamp + "\n" + nonce + "\n" + method + "\n" + path + "\n" + bodyHash;
        String signature = hmac(payload);

        HttpRequest request = HttpRequest.newBuilder(URI.create(base + path))
            .timeout(java.time.Duration.ofSeconds(15))
            .header("Accept", "application/json")
            .header("Content-Type", "application/json")
            .header("X-HF-Key", keyId)
            .header("X-HF-Timestamp", timestamp)
            .header("X-HF-Nonce", nonce)
            .header("X-HF-Signature", signature)
            .method(method, body == null
                ? HttpRequest.BodyPublishers.noBody()
                : HttpRequest.BodyPublishers.ofString(raw, StandardCharsets.UTF_8))
            .build();

        HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("API " + response.statusCode() + ": " + response.body());
        }
        return response.body().isBlank() ? new JsonObject() : gson.fromJson(response.body(), JsonObject.class);
    }

    private String hmac(String payload) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
    }
}
