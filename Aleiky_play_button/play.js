// Connection to Flask

console.log("Play page loaded!");

document.addEventListener("DOMContentLoaded", async function () {

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/start",
            {
                method: "POST"
            }
        );

        const data = await response.json();

        console.log("Flask response:", data);

    } catch (error) {
        console.error("Connection error:", error);
    }

});