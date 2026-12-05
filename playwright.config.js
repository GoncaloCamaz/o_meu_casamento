// @ts-check
const { defineConfig, devices } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  reporter: "list",
  webServer: {
    // Servidor estático do Python com fila de ligações maior: a predefinida (5)
    // às vezes recusa ligações com vários workers de teste em paralelo
    command:
      "python3 -c \"import http.server as h; h.ThreadingHTTPServer.request_queue_size = 128; h.test(HandlerClass=h.SimpleHTTPRequestHandler, ServerClass=h.ThreadingHTTPServer, port=4173, bind='127.0.0.1')\"",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    stderr: "ignore",
  },
  use: {
    baseURL: "http://127.0.0.1:4173",
    // Os convidados estão em Portugal
    timezoneId: "Europe/Lisbon",
    locale: "pt-PT",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "telemovel", use: { ...devices["Pixel 7"] } },
  ],
});
