# Crypto Data Dashboard

## Project Overview

This project is a **real-time cryptocurrency dashboard** built with **React + TypeScript** that visualizes live and historical market data.

The application consumes data from a **mock Node.js backend** which provides:

* **REST APIs** for historical market data
* **WebSocket streaming** for real-time updates

The dashboard simulates a simplified crypto exchange interface with:

* Live price chart
* Real-time order book
* Pair selection
* Stream filtering
* WebSocket connection management

The UI is responsive and designed to resemble a simplified trading interface.

---

# Project Structure

```
ASSESSMENT-MULTIBANK
│
├── crypto-mock-server
│   Node.js Express server providing mock crypto data
│
└── crypto-dashboard-app
    React + TypeScript frontend dashboard
```

### Backend (Mock Server)

Provides:

* REST APIs for historical data
* WebSocket server for real-time updates

### Frontend (Dashboard)

Responsible for:

* Fetching historical data
* Subscribing to real-time streams
* Rendering chart and order book
* Managing WebSocket connection lifecycle

---

# Technologies Used

### Frontend

* React
* TypeScript
* Recharts (charting)
* React Hooks
* Context API (state management)

### Backend

* Node.js
* Express
* WebSocket

---

# Features Implemented

### Crypto Pair Selection

Users can select a trading pair:

```
BTC-USDT
ETH-USDT
XRP-USDT
```

Changing the pair triggers:

* REST API request for historical candles
* WebSocket resubscription for real-time updates

---

### Stream Selection

Users can filter the data stream:

```
All
Candles Only
Order Book Only
```

The WebSocket connection **remains active**, and the UI filters the received data accordingly.

---

### Real-time Candle Chart

The dashboard displays a live price chart.

Features:

* Historical candles fetched via REST API
* Live updates via WebSocket
* Efficient state updates
* Client-side caching of historical data

When switching back to a previously viewed pair, cached data is reused instead of calling the API again.

---

### Real-time Order Book

Displays market depth with two sections:

**Asks (Sell Orders)** – colored red
**Bids (Buy Orders)** – colored green

Each section displays:

```
Price
Amount
Total
```

The order book updates in real-time using WebSocket data.

A **mid-price** indicator is displayed between bids and asks.

---

### WebSocket Connection Handling

The application automatically:

* Connects to the WebSocket server on page load
* Subscribes to the selected crypto pair
* Handles reconnection if the connection drops
* Displays connection status to the user

Connection states include:

```
Connecting
Live Market Data
Reconnecting
```

A short delay is implemented to prevent flickering during quick reconnects.

---

### Responsive Layout

The dashboard layout adapts to different screen sizes:

Desktop:

```
Chart | Order Book
```

Mobile:

```
Chart
Order Book
```

---

# Assumptions & Trade-offs

### Assumptions

* The backend provides **complete order book snapshots** rather than incremental updates.
* Candle updates always correspond to the **latest candle interval**.

### Trade-offs

To keep the implementation simple:

* The chart displays **closing prices** instead of full candlestick visualization.
* Order book depth is limited to the data provided by the mock server.
* No external state libraries (Redux, Zustand) were used; **React Context** was sufficient.

---

# Bonus Features Implemented

The following improvements were added beyond the base requirements:

* WebSocket auto-reconnection
* Connection status indicator
* Candle data caching
* Loading indicators
* Sticky order book header
* Price movement indicator
* Responsive layout improvements

---

# Running the Application

## 1. Start the Mock Server

Navigate to the backend folder:

```
cd crypto-mock-server
```

Install dependencies:

```
npm install
```

Start the server:

```
npm start
```

The server will run on:

```
http://localhost:3001
```

---

## 2. Start the React Dashboard

Open a new terminal and navigate to:

```
cd crypto-dashboard-app
```

Install dependencies:

```
npm install
```

Start the React development server:

```
npm run dev
```

The dashboard will run on:

```
http://localhost:5173
```

---

# WebSocket Subscription Flow

When the dashboard loads, it sends the following message to the WebSocket server:

```
{
  "type": "subscribe",
  "pair": "BTC-USDT",
  "stream": "all"
}
```

The server then streams updates such as:

```
candle_update
orderbook_update
```

These updates are processed by a custom `useWebSocket` hook.

---

# Error Handling

Basic error handling is implemented for:

* REST API failures
* WebSocket connection drops
* Server unavailability

The UI displays appropriate connection indicators when the WebSocket reconnects.

---

# Possible Future Improvements

* Candlestick chart visualization
* Order book depth visualization
* Virtualized order book for large datasets
* Unit tests for WebSocket and state logic
* Performance optimizations for very high update frequencies

---

# Author

Frontend coding challenge implementation for **Multibank Frontend Assessment**.
