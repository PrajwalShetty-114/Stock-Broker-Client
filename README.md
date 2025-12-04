# Stock Escrow - Real-Time Stock Broker Dashboard

This project is a real-time stock broker client dashboard that simulates stock price updates for a predefined list of tickers. Users can "log in" with an email, subscribe to specific stocks, and see a live feed of price changes.

## Features

*   **Real-time Price Updates**: Get live price updates for subscribed stocks every second.
*   **User Simulation**: "Log in" with an email to simulate a user session.
*   **Stock Subscriptions**: Subscribe to and unsubscribe from a list of available stocks.
*   **Live Feed**: See a running feed of all price changes for your subscribed stocks.
*   **Simple and Lightweight**: Built with Node.js, Express, and Socket.IO for a fast and efficient experience.

## Technologies Used

*   **Backend**: Node.js, Express, Socket.IO
*   **Frontend**: HTML, CSS, JavaScript

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

You need to have [Node.js](https://nodejs.org/) and [npm](https://www.npmjs.com/) installed on your machine.

### Installation

1.  Clone the repository:
    ```sh
    git clone https://github.com/PrajwalShetty-114/Stock-Broker-Client.git
    ```
2.  Navigate to the project directory:
    ```sh
    cd stack-escrew
    ```
3.  Install the dependencies:
    ```sh
    npm install
    ```

### Running the Application

1.  Start the server:
    ```sh
    npm start
    ```
2.  Open your web browser and go to `http://localhost:3000`.

## How to Use

1.  **Login**: Enter your email address and click the "Login" button.
2.  **Subscribe to Stocks**: In the "Available Stocks" section, you will see a list of supported stocks. Click the "Subscribe" button next to a stock to start receiving price updates.
3.  **View Subscriptions**: Your subscribed stocks will appear in the "Your Subscriptions" section, with their prices updated in real-time.
4.  **Live Price Feed**: The "Live Price Feed" section shows a running log of all price changes for the stocks you are subscribed to.
5.  **Unsubscribe**: To stop receiving updates for a stock, click the "Unsubscribe" button next to it in the "Your Subscriptions" section.
