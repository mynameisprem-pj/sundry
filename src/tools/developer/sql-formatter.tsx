"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";

export default createTextTool({
  input: { label: "SQL", sample: "select u.name, count(*) as orders from users u join orders o on o.user_id=u.id where o.total>100 group by u.name order by orders desc" },
  options: {
    language: pick("Database", "sql", { sql: "Standard", postgresql: "PostgreSQL", mysql: "MySQL", sqlite: "SQLite", transactsql: "SQL Server", bigquery: "BigQuery" }),
    keywordCase: pick("Keywords", "upper", { upper: "UPPER", lower: "lower", preserve: "Keep" }),
  },
  mono: true,
  fileName: "query.sql",
  async transform(text, options) {
    const { format } = await import("sql-formatter");
    try {
      return format(text, { ...options, tabWidth: 2 });
    } catch (error) {
      throw new Error(`This could not be formatted. ${(error as Error).message.split("\n")[0]}`);
    }
  },
});
