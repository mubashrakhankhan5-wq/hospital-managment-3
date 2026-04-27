
    const API_URL = "https://ominous-guacamole-6vgrvw7jxr7xh4ppx-3000.app.github.dev";
    let activeTable = "";
    let activeId = "";

    async function updateStats() {
        const res = await fetch(`${API_URL}/stats/dashboard`);
        const data = await res.json();
        document.getElementById('pCount').innerText = data.patients;
        document.getElementById('dCount').innerText = data.doctors;
        document.getElementById('rTotal').innerText = "$" + data.revenue;
    }

    async function loadTable(name, idField) {
        activeTable = name.toLowerCase();
        activeId = idField;
        document.getElementById('dashView').style.display = 'none';
        document.getElementById('tableView').style.display = 'block';
        document.getElementById('tName').innerText = name;

        const res = await fetch(`${API_URL}/${activeTable}`);
        const data = await res.json();
        
        if (data.length > 0) {
            const cols = Object.keys(data[0]);
            document.getElementById('thead').innerHTML = `<tr>${cols.map(c => `<th>${c}</th>`).join('')}<th>Action</th></tr>`;
            document.getElementById('tbody').innerHTML = data.map(row => `
                <tr>
                    ${cols.map(c => `<td>${row[c]}</td>`).join('')}
                    <td><button class="btn-del" onclick="deleteRow(${row[activeId]})">🗑️</button></td>
                </tr>
            `).join('');
        } else {
            document.getElementById('tbody').innerHTML = "<tr><td colspan='10'>No data found. Add some!</td></tr>";
        }
    }

    function openModal() {
        // Sample columns based on selected table
        const inputs = {
            patients: ['patient_id', 'name', 'age', 'gender', 'phone'],
            doctors: ['doctor_id', 'name', 'specialization', 'dept_id'],
            medicines: ['med_id', 'name', 'price'],
            billing: ['bill_id', 'patient_id', 'amount', 'date']
        };
        const cols = inputs[activeTable] || ['id', 'name'];
        document.getElementById('modalInputs').innerHTML = cols.map(c => `
            <input type="text" id="val-${c}" placeholder="${c}" style="width:100%; margin-bottom:10px; padding:8px;">
        `).join('');
        document.getElementById('modal').style.display = 'block';
    }

    async function submitForm() {
        const inputs = document.querySelectorAll('#modalInputs input');
        const body = {};
        inputs.forEach(inp => body[inp.id.replace('val-', '')] = inp.value);

        await fetch(`${API_URL}/${activeTable}`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(body)
        });
        document.getElementById('modal').style.display = 'none';
        loadTable(activeTable.toUpperCase(), activeId);
    }

    async function deleteRow(id) {
        if(confirm("Delete this?")) {
            await fetch(`${API_URL}/${activeTable}/${activeId}/${id}`, { method: 'DELETE' });
            loadTable(activeTable.toUpperCase(), activeId);
        }
    }

    window.onload = updateStats();
