"use client";

import { useState } from "react";
import { TextField } from "@/components/kit";

const CODES = `100 Continue|Send the rest of the request
101 Switching Protocols|Moving to another protocol, such as WebSocket
200 OK|It worked
201 Created|Something new was made
202 Accepted|Received, and will be handled later
204 No Content|It worked and there is nothing to send back
206 Partial Content|Part of a file, as asked
301 Moved Permanently|Use the new address from now on
302 Found|Use another address for now
303 See Other|Get the result from another address
304 Not Modified|Your saved copy is still good
307 Temporary Redirect|Same as 302, keeping the method
308 Permanent Redirect|Same as 301, keeping the method
400 Bad Request|The request makes no sense to the server
401 Unauthorized|Sign in first
402 Payment Required|Payment is needed
403 Forbidden|You are known, but not allowed
404 Not Found|Nothing lives at this address
405 Method Not Allowed|Wrong method, such as POST where only GET works
406 Not Acceptable|The server cannot reply in the format you asked for
408 Request Timeout|You took too long to send the request
409 Conflict|It clashes with the current state
410 Gone|It was here, and has been removed for good
411 Length Required|Say how long the content is
412 Precondition Failed|A condition in the headers was not met
413 Content Too Large|The upload is too big
414 URI Too Long|The address is too long
415 Unsupported Media Type|The server does not take this format
418 I'm a teapot|A joke from 1998
422 Unprocessable Content|The format is right but the values are not
425 Too Early|The request might be replayed
426 Upgrade Required|Use a newer protocol
429 Too Many Requests|Slow down
431 Request Header Fields Too Large|The headers, often cookies, are too big
451 Unavailable For Legal Reasons|Blocked by law
500 Internal Server Error|Something broke on the server
501 Not Implemented|The server cannot do that
502 Bad Gateway|A server behind this one gave a bad reply
503 Service Unavailable|Overloaded or down for repairs
504 Gateway Timeout|A server behind this one took too long
507 Insufficient Storage|The server is out of space
511 Network Authentication Required|Sign in to the network, such as hotel Wi-Fi`
  .split("\n")
  .map((line) => {
    const [title, meaning] = line.split("|");
    return { code: title.slice(0, 3), name: title.slice(4), meaning };
  });

export default function HttpStatusCodes() {
  const [query, setQuery] = useState("");
  const found = CODES.filter(({ code, name, meaning }) => `${code} ${name} ${meaning}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="stack narrow">
      <TextField label="Search by number or word" value={query} onChange={setQuery} placeholder="404 or redirect" />
      <table>
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Meaning</th>
          </tr>
        </thead>
        <tbody>
          {found.map(({ code, name, meaning }) => (
            <tr key={code}>
              <td>
                <strong>{code}</strong>
              </td>
              <td>{name}</td>
              <td>{meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!found.length && <p>No code matches that.</p>}
    </div>
  );
}
