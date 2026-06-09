document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);

  const res = await fetch("http://localhost:5000/api/upload", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();

  const tableBody = document.getElementById("tableBody");
  tableBody.innerHTML = "";
  const labels = [];
  const counts = [];
  const colors = [];

  data.results.forEach((zone) => {
    const statusColor = zone.status === "danger" ? "text-red-600" : "text-green-600";
    const statusText = zone.status === "danger" ? "🚨 Overcrowded" : "✅ Safe";

    tableBody.innerHTML += `
      <tr class="border">
        <td class="p-3">${zone.zone}</td>
        <td class="p-3">${zone.count}</td>
        <td class="p-3">${zone.limit}</td>
        <td class="p-3 font-semibold ${statusColor}">${statusText}</td>
      </tr>
    `;
    labels.push(zone.zone);
    counts.push(zone.count);
    colors.push(zone.status === "danger" ? "red" : "green");
  });

  document.getElementById("results").classList.remove("hidden");

  const ctx = document.getElementById("chart").getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "People Count",
          data: counts,
          backgroundColor: colors,
        },
      ],
    },
    options: {
      scales: {
        y: { beginAtZero: true, title: { display: true, text: "Count" } },
      },
    },
  });
});