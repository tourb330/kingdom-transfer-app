pkill -f "wrangler.*dev" ; sleep 1; rm -rf .wrangler; node scripts/build.mjs >/dev/null
npx wrangler -c wrangler.test.jsonc d1 execute kingdom-transfer --local --file schema.sql >/dev/null 2>&1 && npx wrangler -c wrangler.test.jsonc d1 execute kingdom-transfer --local --file seed.sql >/dev/null 2>&1
nohup npx wrangler -c wrangler.test.jsonc dev --port 8787 > /tmp/dev.log 2>&1 &
for i in $(seq 30); do curl -s --noproxy '*' localhost:8787/api/setup | grep -q needed && break; sleep 1; done
