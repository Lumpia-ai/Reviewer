export const SAMPLE_STUDY_MATERIAL = {
  name: "Computer_Networks_and_Web_Protocols_Summary.txt",
  content: `COMPUTER NETWORKS & WEB PROTOCOLS REVIEW NOTES

1. FUNDAMENTALS OF NETWORKING
A Computer Network is defined as a system that connects multiple computers and communication devices to share data, hardware resources, and applications.
Bandwidth refers to the maximum rate of data transfer across a given network path in a specific amount of time.
Latency is the time taken for a data packet to travel from its source to its destination across a network.
Throughput is the actual amount of data successfully transmitted over a network connection in a given time period.

2. THE OSI & TCP/IP MODELS
The OSI Model is a conceptual framework consisting of 7 distinct layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application.
The Physical Layer handles the transmission of raw bits over physical transmission media such as copper cables and fiber optics.
The Data Link Layer is responsible for node-to-node data transfer and Media Access Control (MAC) address framing.
The Network Layer handles logical IP addressing and packet routing across intermediate routers.
The Transport Layer provides end-to-end communication, error detection, and flow control between host applications.
TCP (Transmission Control Protocol) is a connection-oriented protocol that ensures reliable, ordered, and error-checked delivery of byte streams.
UDP (User Datagram Protocol) is a connectionless, lightweight protocol that prioritizes low latency and transmission speed over guaranteed packet delivery.

3. WEB ARCHITECTURE & HTTP
HTTP (Hypertext Transfer Protocol) is an application-layer protocol used for transmitting hypermedia documents across the World Wide Web.
HTTPS is defined as HTTP secured with TLS/SSL cryptographic encryption to protect data integrity and privacy against eavesdropping.
DNS (Domain Name System) refers to the hierarchical distributed naming system that translates human-friendly domain names into numerical IP addresses.
HTTP Status Code 200 indicates that the client request has succeeded.
HTTP Status Code 404 indicates that the requested server resource could not be found.
HTTP Status Code 500 indicates an unexpected internal server error that prevented it from fulfilling the request.

4. WEB SECURITY & CACHING
A Firewall is a network security device that monitors and filters incoming and outgoing network traffic based on predetermined security rules.
A Proxy Server is an intermediate server acting as a gateway between an end user client and the target origin server.
A Content Delivery Network (CDN) refers to a geographically distributed network of proxy servers that cache web assets close to users to reduce latency.
Cross-Site Scripting (XSS) is a security vulnerability where malicious client-side scripts are injected into trusted web applications.
SQL Injection is a code injection technique where malicious SQL statements are inserted into entry fields for execution by the backend database.
`
};
