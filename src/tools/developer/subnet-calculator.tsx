"use client";

import { createCalculator } from "@/components/factories/calculator";
import { str } from "@/components/kit";
import { describeSubnet } from "@/lib/subnet";

export default createCalculator({
  options: { cidr: str("Address and prefix", "192.168.1.10/24") },
  compute({ cidr }) {
    const net = describeSubnet(cidr);
    return [
      ["Network", `${net.network}/${net.prefix}`, "main"],
      ["Usable addresses", net.usable.toLocaleString("en-US")],
      ["First", net.first],
      ["Last", net.last],
      ["Broadcast", net.broadcast],
      ["Mask", net.mask],
      ["Wildcard", net.wildcard],
    ];
  },
});
