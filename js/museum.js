let objectIds = [];
/* -----------------------------
   PAGE LOAD
----------------------------- */
document.addEventListener("DOMContentLoaded", () => {
    loadObjectIds();
    setupPageButtons();
    // Change artwork every 10 seconds
    setInterval(() => {
        loadRandomExhibition();
    }, 10000);
});
/* -----------------------------
   PAGE CONTROLS
----------------------------- */
function setupPageButtons() {
    const menuToggle = document.getElementById("menuToggle");
    const museumLogo = document.getElementById("museumLogo");
    const mobileMenu = document.getElementById("mobileMenu");
    const searchButton = document.getElementById("listOfItems");
    const exhibitionButton = document.getElementById("currentExhibitions");
    const toggleMenu = () => {
        mobileMenu?.classList.toggle("open");
    };
    menuToggle?.addEventListener("click", toggleMenu);
    museumLogo?.addEventListener("click", toggleMenu);
    searchButton?.addEventListener("click", searchItemsByCulture);
    exhibitionButton?.addEventListener("click", loadRandomExhibition);
}
/* -----------------------------
   API LOADING
----------------------------- */
async function loadObjectIds() {
    try {
        const response = await fetch("https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=*");
        if (!response.ok) {
            throw new Error("Failed to fetch object IDs");
        }
        const data = await response.json();
        if (Array.isArray(data.objectIDs)) {
            objectIds = data.objectIDs;
            if (objectIds.length > 0) {
                loadRandomExhibition();
            }
        }
    }
    catch (error) {
        console.error("Error loading object IDs:", error);
    }
}
async function loadRandomExhibition() {
    try {
        if (objectIds.length === 0)
            return;
        const randomIndex = Math.floor(Math.random() * objectIds.length);
        const randomObjectID = objectIds[randomIndex];
        const response = await fetch(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${randomObjectID}`);
        if (!response.ok) {
            throw new Error("Failed to fetch object details");
        }
        const data = await response.json();
        renderObject(data);
    }
    catch (error) {
        console.error("Error loading random exhibition:", error);
    }
}
/* -----------------------------
   RENDER OBJECT
----------------------------- */
function renderObject(data) {
    renderImage(data);
    renderObjectProperties(data);
    renderMeasurements(data.measurements);
}
/* -----------------------------
   IMAGE
----------------------------- */
function renderImage(data) {
    const img = document.getElementById("image");
    if (!img)
        return;
    let imageUrl = data?.primaryImageSmall || data?.primaryImage;
    if (imageUrl && imageUrl !== "") {
        img.src = imageUrl;
    }
    else {
        img.src = "images/akicholong.jpg";
    }
    img.alt = data?.title ?? "Museum Object";
}
/* -----------------------------
   OBJECT PROPERTIES
----------------------------- */
function renderObjectProperties(data) {
    const container = document.getElementById("objectProperties");
    if (!container)
        return;
    clearElement(container);
    const propertiesToDisplay = [
        "title",
        "accessionNumber",
        "accessionYear",
        "artistDisplayName",
        "objectDate",
        "objectName",
        "culture",
        "medium",
        "dimensions",
        "creditLine",
        "country",
        "city",
        "department"
    ];
    for (const key of propertiesToDisplay) {
        const humanReadableKey = formatKey(key);
        addPropertyRow(container, humanReadableKey, data?.[key]);
    }
}
/* -----------------------------
   MEASUREMENTS
----------------------------- */
function renderMeasurements(measurements) {
    const container = document.getElementById("measurementProperties");
    if (!container)
        return;
    clearElement(container);
    if (!Array.isArray(measurements) || measurements.length === 0) {
        addPropertyRow(container, "Measurements", "Not Available");
        return;
    }
    measurements.forEach((measurement) => {
        const section = document.createElement("div");
        section.style.marginBottom = "12px";
        section.style.border = "2.5px solid rgba(43,43,53,0.5)";
        addPropertyRow(section, "Element Name", measurement?.elementName);
        addPropertyRow(section, "Element Description", measurement?.elementDescription);
        const elementMeasurements = measurement?.elementMeasurements;
        if (elementMeasurements && typeof elementMeasurements === "object") {
            Object.entries(elementMeasurements).forEach(([key, value]) => {
                addPropertyRow(section, formatKey(key), value);
            });
        }
        else {
            addPropertyRow(section, "Element Measurements", "Not Available");
        }
        container.appendChild(section);
    });
}
/* -----------------------------
   UI HELPERS
----------------------------- */
function addPropertyRow(container, key, value) {
    const row = document.createElement("div");
    const label = document.createElement("span");
    label.textContent = `${key}: `;
    const valueSpan = document.createElement("span");
    valueSpan.textContent = formatValue(value);
    valueSpan.style.color = "rgba(174,174,237,1)";
    row.appendChild(label);
    row.appendChild(valueSpan);
    container.appendChild(row);
}
function clearElement(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}
/* -----------------------------
   FORMAT HELPERS
----------------------------- */
function formatKey(key) {
    return key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (str) => str.toUpperCase());
}
function formatValue(value) {
    if (value === null || value === undefined || value === "") {
        return "Not Available";
    }
    if (Array.isArray(value)) {
        return value.join(", ");
    }
    if (typeof value === "object") {
        return JSON.stringify(value);
    }
    return String(value);
}
