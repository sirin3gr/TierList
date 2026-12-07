// ===== SELECTION DES ELEMENTS
// Je recupere les elements de la page dont j'ai besoin avec leur id ou leur classe
const poolImages = document.getElementById('pool-images');
const btnReset = document.getElementById('btn-reset');
const inputUpload = document.getElementById('input-upload');
const tierZones = document.querySelectorAll('.tier-zone');
// querySelectorAll renvoie toutes les images (classe tier-item) presentes au depart
let tierItems = document.querySelectorAll('.tier-item');

// elementEnDrag garde l'image qu'on est en train de glisser (null = aucune)
let elementEnDrag = null;
// compteurUpload sert a donner un id unique a chaque image ajoutee (upload-0, upload-1...)
let compteurUpload = 0;

// ===== COMPTEUR D'IMAGES PAR TIER
function mettreAJourCompteurs() {
    // Pour chaque tier, je compte ses images et je stocke le nombre dans data-count
    // (le CSS affiche ensuite "X items" a partir de cet attribut)
    tierZones.forEach(function(zone) {
        const nbImages = zone.querySelectorAll('.tier-item').length;
        zone.setAttribute('data-count', nbImages);
    });
}

// ===== GESTIONNAIRES D'EVENEMENTS DRAG & DROP
// Quand je commence a glisser une image
function handleDragStart(e) {
    // e.target = l'image attrapee, je la memorise et je lui mets la classe dragging (elle devient transparente)
    elementEnDrag = e.target;
    e.target.classList.add('dragging');
    // dataTransfer transporte l'id de l'image jusqu'a la zone ou je la depose
    e.dataTransfer.setData('text/plain', e.target.id);
    e.dataTransfer.effectAllowed = 'move';
}

// Quand je lache l'image (que le depot ait reussi ou non)
function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    elementEnDrag = null;
}

// Pendant que l'image survole une zone
function handleDragOver(e) {
    // Par defaut le navigateur refuse le depot : preventDefault() l'autorise
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

// Quand l'image entre dans une zone : j'ajoute drag-over pour la mettre en surbrillance
function handleDragEnter(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

// Quand l'image sort de la zone : je retire la surbrillance
function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

// Quand je lache l'image sur une zone (tier ou pool)
function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    // Je recupere l'id transporte par dataTransfer, puis l'image grace a cet id
    const id = e.dataTransfer.getData('text/plain');
    const image = document.getElementById(id);
    
    // currentTarget = la zone qui a recu le depot ; appendChild deplace l'image dedans
    if (image) {
        e.currentTarget.appendChild(image);
        mettreAJourCompteurs();
    }
}

// ===== ATTACHER LES EVENEMENTS
// Je branche les evenements sur une image (utilisee pour les images de depart et celles ajoutees)
function attacherDragEvents(image) {
    image.addEventListener('dragstart', handleDragStart);
    image.addEventListener('dragend', handleDragEnd);
    
    // Double-clic renvoie l'image dans le pool
    image.addEventListener('dblclick', function() {
        poolImages.appendChild(image);
        mettreAJourCompteurs();
    });
}

// Attacher sur toutes les images de départ (boucle sur chaque image)
tierItems.forEach(function(image) {
    attacherDragEvents(image);
});

// Attacher les events de drop sur chaque zone de Tier
// (dragover et dragenter/dragleave pour le survol, drop pour le depot)
tierZones.forEach(function(zone) {
    zone.addEventListener('dragover', handleDragOver);
    zone.addEventListener('dragenter', handleDragEnter);
    zone.addEventListener('dragleave', handleDragLeave);
    zone.addEventListener('drop', handleDrop);
});

// Attacher les events de drop sur le Pool
poolImages.addEventListener('dragover', handleDragOver);
poolImages.addEventListener('dragenter', handleDragEnter);
poolImages.addEventListener('dragleave', handleDragLeave);
poolImages.addEventListener('drop', handleDrop);

// ===== BOUTON RESET
btnReset.addEventListener('click', function() {
    // confirm() ouvre une fenetre Oui/Non pour eviter de tout remettre par erreur
    if (!confirm("Remettre toutes les images dans le pool?")) {
        return;
    }
    
    // Je prends toutes les images et je les renvoie dans le pool
    const toutesLesImages = document.querySelectorAll('.tier-item');
    toutesLesImages.forEach(function(image) {
        poolImages.appendChild(image);
    });
    
    // Feedback visuel (bordure verte temporaire)
    poolImages.style.borderColor = '#66bb6a';
    setTimeout(function() {
        poolImages.style.borderColor = '';
    }, 500);
    
    mettreAJourCompteurs();
});

// ===== UPLOAD D'IMAGES (FileReader)
// Quand l'utilisateur choisit des fichiers avec le bouton "+ Ajouter des images"
inputUpload.addEventListener('change', function(e) {
    const fichiers = e.target.files;
    
    for (let i = 0; i < fichiers.length; i++) {
        const fichier = fichiers[i];
        
        if (!fichier.type.startsWith('image/')) {
            continue; // Ignore si ce n'est pas une image
        }
        
        // FileReader lit le fichier choisi ; readAsDataURL le transforme en texte utilisable comme src
        const reader = new FileReader();
        
        // onload s'execute quand la lecture est terminee : je cree alors l'image
        reader.onload = function(event) {
            const img = document.createElement('img');
            img.src = event.target.result;
            img.alt = fichier.name.replace(/\.[^.]*$/, ''); // Retire l'extension pour le alt
            img.className = 'tier-item';
            img.draggable = true;
            img.id = 'upload-' + compteurUpload;
            compteurUpload++;
            
            // La nouvelle image peut etre glissee comme les autres
            attacherDragEvents(img);
            poolImages.appendChild(img);
        };
        
        reader.readAsDataURL(fichier);
    }
    // Reset l'input pour pouvoir ré-uploader les mêmes fichiers au besoin
    e.target.value = '';
});

// ===== INITIALISATION AU DEMARRAGE
mettreAJourCompteurs();