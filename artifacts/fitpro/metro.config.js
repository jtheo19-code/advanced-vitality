const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  /node_modules\/pdf-parse\/.*/,
  /node_modules\/.pnpm\/pdf-parse.*/,
];

module.exports = config;
