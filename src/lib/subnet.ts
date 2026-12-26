const show = (n: number) => [24, 16, 8, 0].map((shift) => Math.floor(n / 2 ** shift) % 256).join(".");

export function describeSubnet(cidr: string) {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(cidr.trim());
  const parts = match?.slice(1, 5).map(Number);
  const prefix = Number(match?.[5]);
  if (!parts || parts.some((part) => part > 255) || prefix > 32) throw new Error("Write an address like 192.168.1.0/24.");
  const address = parts.reduce((sum, part) => sum * 256 + part, 0);
  const size = 2 ** (32 - prefix);
  const network = Math.floor(address / size) * size;
  const last = network + size - 1;
  // /31 links and /32 hosts have no separate network or broadcast address.
  const edge = prefix >= 31 ? 0 : 1;
  return {
    prefix,
    network: show(network),
    broadcast: edge ? show(last) : "None",
    first: show(network + edge),
    last: show(last - edge),
    usable: size - edge * 2,
    mask: show(2 ** 32 - size),
    wildcard: show(size - 1),
  };
}
