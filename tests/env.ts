import dotenv from "dotenv";

dotenv.config({ path: ".env.test", override: true, quiet: true });
process.env.NODE_ENV = "test";

if (!process.env.DB_NAME?.endsWith("_test")) {
    throw new Error("DB_NAME di .env.test harus berakhiran _test");
}
jest.spyOn(console, "log").mockImplementation(() => {});
jest.spyOn(console, "error").mockImplementation(() => {});

process.env.UPLOAD_MENU_DIR = require("path").join(require("os").tmpdir(), "cafe-test-upload", "image", "menu");
