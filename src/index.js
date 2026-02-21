import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(
  readFileSync(join(__dirname, "../config.json"), "utf-8"),
);

function renderView(filename) {
  const template = readFileSync(join(__dirname, "../views", filename), "utf-8");
  return template
    .replaceAll("{{CITY}}", config.city)
    .replaceAll("{{WIFI_SSID}}", config.wifi.ssid)
    .replaceAll("{{WIFI_PASSWORD}}", config.wifi.password)
    .replaceAll("{{ADMIN_PASSWORD}}", config.adminPassword);
}

const app = express();
const server = createServer(app);
const io = new Server(server);

let color = "black";

io.on("connection", (socket) => {
  socket.emit("color", color);

  socket.on("emoji", (emoji) => {
    socket.broadcast.emit("emoji", emoji);
  });

  socket.on("color", (selectedColor) => {
    color = selectedColor;
    socket.broadcast.emit("color", selectedColor);
  });

  socket.on("message", (message) => {
    io.emit("messageForReview", message);
  });

  socket.on("acceptMessage", (message) => {
    io.emit("message", message);
  });

  socket.on("refresh", () => {
    io.emit("refresh");
  });
});

app.get("/", (req, res) => {
  res.sendFile("index.html", { root: "./views" });
});

app.get("/display", (req, res) => {
  res.type("html").send(renderView("display.html"));
});

app.get("/admin", (req, res) => {
  res.type("html").send(renderView("admin.html"));
});

server.listen(process.env.PORT || 3000, () => {
  console.log("listening on *:3000");
});
