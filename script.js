// Application Leads Tracker
class LeadsTracker {
    constructor() {
        this.leads = this.loadLeads();
        this.currentFilter = 'all';
        this.searchTerm = '';
        
        this.initializeElements();
        this.bindEvents();
        this.renderLeads();
        this.updateStats();
    }
    
    initializeElements() {
        this.leadInput = document.getElementById('leadInput');
        this.addLeadBtn = document.getElementById('addLeadBtn');
        this.leadsList = document.getElementById('leadsList');
        this.totalLeads = document.getElementById('totalLeads');
        this.todayLeads = document.getElementById('todayLeads');
        this.searchInput = document.getElementById('searchInput');
        this.statusFilter = document.getElementById('statusFilter');
    }
    
    bindEvents() {
        this.addLeadBtn.addEventListener('click', () => this.addLead());
        this.leadInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addLead();
        });
        this.searchInput.addEventListener('input', (e) => {
            this.searchTerm = e.target.value.toLowerCase();
            this.renderLeads();
        });
        this.statusFilter.addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.renderLeads();
        });
    }
    
    addLead() {
        const leadName = this.leadInput.value.trim();
        
        if (!leadName) {
            this.showNotification('Veuillez entrer un nom de lead', 'error');
            return;
        }
        
        // Vérifier si le lead existe déjà
        if (this.leads.some(lead => lead.name.toLowerCase() === leadName.toLowerCase())) {
            this.showNotification('Ce lead existe déjà', 'warning');
            return;
        }
        
        const newLead = {
            id: Date.now(),
            name: leadName,
            status: 'nouveau',
            dateAdded: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        };
        
        this.leads.unshift(newLead);
        this.saveLeads();
        this.renderLeads();
        this.updateStats();
        this.leadInput.value = '';
        
        this.showNotification(`Lead "${leadName}" ajouté avec succès`, 'success');
    }
    
    updateLeadStatus(leadId, newStatus) {
        const lead = this.leads.find(l => l.id === leadId);
        if (lead) {
            lead.status = newStatus;
            lead.lastUpdated = new Date().toISOString();
            this.saveLeads();
            this.renderLeads();
            this.updateStats();
            this.showNotification(`Statut mis à jour vers "${newStatus}"`, 'success');
        }
    }
    
    deleteLead(leadId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce lead ?')) {
            this.leads = this.leads.filter(l => l.id !== leadId);
            this.saveLeads();
            this.renderLeads();
            this.updateStats();
            this.showNotification('Lead supprimé', 'info');
        }
    }
    
    editLead(leadId) {
        const lead = this.leads.find(l => l.id === leadId);
        if (lead) {
            const newName = prompt('Modifier le nom du lead:', lead.name);
            if (newName && newName.trim() !== lead.name) {
                // Vérifier si le nouveau nom existe déjà
                if (this.leads.some(l => l.id !== leadId && l.name.toLowerCase() === newName.toLowerCase())) {
                    this.showNotification('Ce nom de lead existe déjà', 'warning');
                    return;
                }
                lead.name = newName.trim();
                lead.lastUpdated = new Date().toISOString();
                this.saveLeads();
                this.renderLeads();
                this.showNotification('Lead modifié avec succès', 'success');
            }
        }
    }
    
    getFilteredLeads() {
        let filtered = this.leads;
        
        // Filtrer par statut
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(lead => lead.status === this.currentFilter);
        }
        
        // Filtrer par recherche
        if (this.searchTerm) {
            filtered = filtered.filter(lead => 
                lead.name.toLowerCase().includes(this.searchTerm)
            );
        }
        
        return filtered;
    }
    
    renderLeads() {
        const filteredLeads = this.getFilteredLeads();
        
        if (filteredLeads.length === 0) {
            this.leadsList.innerHTML = `
                <li style="text-align: center; padding: 40px; color: #666; font-style: italic;">
                    ${this.leads.length === 0 ? 'Aucun lead pour le moment' : 'Aucun lead ne correspond à vos critères'}
                </li>
            `;
            return;
        }
        
        this.leadsList.innerHTML = filteredLeads.map(lead => {
            const dateAdded = new Date(lead.dateAdded);
            const formattedDate = dateAdded.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            return `
                <li class="lead-item" data-id="${lead.id}">
                    <div class="lead-info">
                        <div class="lead-name">${this.escapeHtml(lead.name)}</div>
                        <div class="lead-date">Ajouté le ${formattedDate}</div>
                    </div>
                    <div class="lead-status ${lead.status}">${lead.status}</div>
                    <div class="lead-actions">
                        <select onchange="leadsTracker.updateLeadStatus(${lead.id}, this.value)" class="status-select">
                            <option value="nouveau" ${lead.status === 'nouveau' ? 'selected' : ''}>Nouveau</option>
                            <option value="contacte" ${lead.status === 'contacte' ? 'selected' : ''}>Contacté</option>
                            <option value="interesse" ${lead.status === 'interesse' ? 'selected' : ''}>Intéressé</option>
                            <option value="convertis" ${lead.status === 'convertis' ? 'selected' : ''}>Converti</option>
                        </select>
                        <button class="btn-action btn-edit" onclick="leadsTracker.editLead(${lead.id})">✏️</button>
                        <button class="btn-action btn-delete" onclick="leadsTracker.deleteLead(${lead.id})">🗑️</button>
                    </div>
                </li>
            `;
        }).join('');
    }
    
    updateStats() {
        const total = this.leads.length;
        const today = new Date().toDateString();
        const todayLeadsCount = this.leads.filter(lead => 
            new Date(lead.dateAdded).toDateString() === today
        ).length;
        
        this.totalLeads.textContent = total;
        this.todayLeads.textContent = todayLeadsCount;
    }
    
    saveLeads() {
        localStorage.setItem('leadsTracker', JSON.stringify(this.leads));
    }
    
    loadLeads() {
        const saved = localStorage.getItem('leadsTracker');
        return saved ? JSON.parse(saved) : [];
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showNotification(message, type = 'info') {
        // Créer l'élément de notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Styles pour la notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            maxWidth: '300px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease'
        });
        
        // Couleurs selon le type
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        document.body.appendChild(notification);
        
        // Animation d'entrée
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Supprimer après 3 secondes
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Méthode pour exporter les leads
    exportLeads() {
        const dataStr = JSON.stringify(this.leads, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `leads-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
    }
    
    // Méthode pour importer des leads
    importLeads(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedLeads = JSON.parse(e.target.result);
                if (Array.isArray(importedLeads)) {
                    this.leads = [...this.leads, ...importedLeads];
                    this.saveLeads();
                    this.renderLeads();
                    this.updateStats();
                    this.showNotification(`${importedLeads.length} leads importés`, 'success');
                } else {
                    throw new Error('Format de fichier invalide');
                }
            } catch (error) {
                this.showNotification('Erreur lors de l\'importation', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Initialiser l'application quand le DOM est chargé
document.addEventListener('DOMContentLoaded', () => {
    window.leadsTracker = new LeadsTracker();
    
    // Ajouter des raccourcis clavier
    document.addEventListener('keydown', (e) => {
        // Ctrl + N pour nouveau lead
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            document.getElementById('leadInput').focus();
        }
        
        // Ctrl + S pour sauvegarder (export)
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            leadsTracker.exportLeads();
        }
    });
    
    // Ajouter un bouton d'export dans l'interface
    const exportBtn = document.createElement('button');
    exportBtn.textContent = '📤 Exporter';
    exportBtn.className = 'btn-action';
    exportBtn.style.background = '#28a745';
    exportBtn.style.color = 'white';
    exportBtn.style.marginLeft = '10px';
    exportBtn.onclick = () => leadsTracker.exportLeads();
    
    const inputSection = document.querySelector('.input-section');
    inputSection.appendChild(exportBtn);
    
    // Ajouter un input pour l'import
    const importInput = document.createElement('input');
    importInput.type = 'file';
    importInput.accept = '.json';
    importInput.style.display = 'none';
    importInput.onchange = (e) => {
        if (e.target.files[0]) {
            leadsTracker.importLeads(e.target.files[0]);
        }
    };
    
    const importBtn = document.createElement('button');
    importBtn.textContent = '📥 Importer';
    importBtn.className = 'btn-action';
    importBtn.style.background = '#17a2b8';
    importBtn.style.color = 'white';
    importBtn.onclick = () => importInput.click();
    
    inputSection.appendChild(importBtn);
    inputSection.appendChild(importInput);
});
