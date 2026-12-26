"use client";

import { CopyButton, ErrorNote, Progress, Results, useJob } from "@/components/kit";

export default function MyIpAddress() {
  const { data, error } = useJob(async () => {
    const ask = (host: string) =>
      fetch(`https://${host}?format=json`)
        .then((response) => response.json() as Promise<{ ip: string }>)
        .then(({ ip }) => ip)
        .catch(() => "");
    const [v4, any] = await Promise.all([ask("api.ipify.org"), ask("api64.ipify.org")]);
    if (!v4 && !any) throw new Error("Your address could not be looked up. An ad blocker or your connection may be in the way.");
    return { v4: v4 || any, v6: any.includes(":") ? any : "" };
  }, []);
  if (error) return <ErrorNote>{error}</ErrorNote>;
  if (!data) return <Progress label="Looking up" />;
  return (
    <div className="stack narrow">
      <Results
        rows={[
          ["Your public address", data.v4, "main"],
          ["IPv6", data.v6 || "Not in use"],
        ]}
      />
      <CopyButton text={data.v4} />
      <p className="muted">Every website you visit can see this. It points to your internet provider, not your exact location.</p>
    </div>
  );
}
