import { defineConfig } from "vite";
import { Liquid } from "liquidjs";
import fs from "fs";
import fsp from "fs/promises";
import path from "path";

const rootDir = path.resolve(import.meta.dirname);
const templatesDir = path.join(rootDir, "templates");
const sectionsDir = path.join(rootDir, "sections");
const configDir = path.join(rootDir, "config");
const indexHtml = path.join(rootDir, "index.html");

const PAGE_TEMPLATE = "holy.liquid";

function createEngine() {
  const engine = new Liquid({
    root: [templatesDir, sectionsDir],
    extname: ".liquid",
    cache: false,
  });

  engine.registerFilter("asset_url", (input) => `/assets/${input}`);
  engine.registerFilter(
    "stylesheet_tag",
    (href) => `<link rel="stylesheet" href="${href}">`,
  );

  engine.registerTag("schema", {
    parse(token, remainTokens) {
      let tok;
      while ((tok = remainTokens.shift())) {
        if (tok.name === "endschema") break;
      }
    },
    render() {
      return "";
    },
  });

  engine.registerTag("section", {
    parse(token) {
      this.sectionName = token.args.trim().replace(/['"]/g, "");
    },
    async render() {
      const name = this.sectionName;
      if (!fs.existsSync(path.join(sectionsDir, `${name}.liquid`))) {
        return `<!-- section '${name}' not found -->`;
      }
      const settings = await readSettings(name);
      return engine.renderFile(`${name}.liquid`, {
        section: { id: name, type: name, settings },
      });
    },
  });

  return engine;
}

async function readSettings(name) {
  try {
    return JSON.parse(
      await fsp.readFile(path.join(configDir, `${name}.json`), "utf8"),
    );
  } catch {
    return {};
  }
}

function liquid() {
  const engine = createEngine();
  const render = () => engine.renderFile(PAGE_TEMPLATE);

  return {
    name: "liquid",
    enforce: "pre",
    resolveId(id) {
      if (path.resolve(rootDir, id) === indexHtml) return indexHtml;
    },
    load(id) {
      if (id === indexHtml) return render();
    },
    configureServer(server) {
      server.watcher.add([templatesDir, sectionsDir, configDir]);
      server.watcher.on("change", (file) => {
        if (/\.(liquid|json)$/.test(file) && !file.includes("node_modules")) {
          server.ws.send({ type: "full-reload" });
        }
      });
      server.middlewares.use(async (req, res, next) => {
        const url = req.url.split("?")[0];
        if (url !== "/" && url !== "/index.html") return next();
        try {
          const html = await server.transformIndexHtml(req.url, await render());
          res.setHeader("Content-Type", "text/html");
          res.end(html);
        } catch (e) {
          next(e);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [liquid()],
  server: {
    port: 3000,
  },
  build: {
    rolldownOptions: {
      input: indexHtml,
    },
  },
});
