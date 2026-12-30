module.exports = {
    testEnvironment: "node",
    testMatch: ["<rootDir>/tests/**/*.test.ts"],
    setupFiles: ["<rootDir>/tests/env.ts"],
    transform: { "^.+\\.ts$": ["ts-jest", { diagnostics: false }] },
    testTimeout: 20000,
    collectCoverageFrom: [
        "src/**/*.ts",
        "!src/index.ts",          // bootstrap server
        "!src/migrations/**",
        "!src/types/**",
    ],
    coverageReporters: ["text", "html"],
};
