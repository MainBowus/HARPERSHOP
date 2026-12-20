# HarperFunConnect

Paper 1.20.4+ plugin for HarperFUN. It:

- issues one-time `/link` tokens through the signed Server API;
- verifies AuthMe authentication before issuing tokens;
- polls and acknowledges delivery jobs;
- heartbeats server status;
- signs every request with HMAC-SHA256.

## Build

```bash
cd plugin/harperfun-connect
mvn package
```

Copy `target/harperfun-connect-1.0.0.jar` to the server `plugins/` directory.

## Configuration

Set `key_id` and `secret` from `POST /api/admin/server-keys`.
Keep the secret private and replace placeholder values before starting the plugin.

The plugin executes console commands for delivery types:

- `luckperms_rank`: LuckPerms
- `coin`: Essentials-style `/eco give`
- `mmoitems`: MMOItems `/mi give`

Validate these commands against the exact plugin versions on your server before production use.
