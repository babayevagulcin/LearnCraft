import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const config: NextConfig = {
  poweredByHeader: false,
  ...(process.env.LEARNCRAFT_LOCAL_DEMO_BUILD === "1" && { distDir: ".next/presentation" }),
};

export default createNextIntlPlugin()(config);
