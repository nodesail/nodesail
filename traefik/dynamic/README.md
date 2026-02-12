# Dynamic Configuration for External Services

This directory contains Traefik dynamic configuration files for routing to services on external servers.

## Files

- **external-services.yml** - Configuration for nodesail-archive services on external server (13.202.183.139)

## How It Works

1. Traefik watches this directory for changes (`--providers.file.watch=true`)
2. Any `.yml` or `.yaml` files are automatically loaded
3. Changes are applied without restarting Traefik
4. SSL certificates are automatically generated for configured domains

## Adding New External Services

Create a new `.yml` file or add to existing one:

```yaml
http:
  routers:
    my-service:
      rule: "Host(`myapp.example.com`)"
      entryPoints:
        - websecure
      service: my-service
      tls:
        certResolver: letsencrypt

  services:
    my-service:
      loadBalancer:
        servers:
          - url: "http://EXTERNAL_IP:PORT"
        healthCheck:
          path: /health
          interval: 30s
          timeout: 10s
```

## Current Configuration

### Configured Services:
- **archive.nodesail.com** → http://13.202.183.139:3070 (Public Frontend)
- **admin.archive.nodesail.com** → http://13.202.183.139:3077 (Admin Frontend)
- **api.archive.nodesail.com** → http://13.202.183.139:3707 (Backend API)

### Features:
- ✅ Automatic SSL/TLS certificates via Let's Encrypt
- ✅ HTTP to HTTPS redirect
- ✅ Health checks every 30 seconds
- ✅ Hot reload on configuration changes

## Deployment

After modifying files in this directory:

```bash
# No restart needed! Traefik auto-reloads
# But if you want to verify:
docker service logs traefik_traefik -f
```

## Troubleshooting

### Check if config is loaded:
```bash
docker service logs traefik_traefik | grep -i "external-services"
```

### Test connectivity:
```bash
# From Traefik server
curl -I http://13.202.183.139:3070
curl -I http://13.202.183.139:3077
curl -I http://13.202.183.139:3707/health
```

### View in dashboard:
Visit https://traefik.nodesail.com to see all configured routes
