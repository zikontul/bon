// Main Logic
let attachments = [];

document.addEventListener('DOMContentLoaded', () => {
    setupBasicListeners();
    setupItemListeners();
    setupFileHandlers();
    updateFinancials();
});

function setupBasicListeners() {
    const textMappings = [
        { input: 'input_recipient', preview: 'prev_recipient' },
        { input: 'input_code', preview: 'prev_code' },
        { input: 'input_category', preview: 'prev_category' },
        { input: 'input_proj_desc', preview: 'prev_proj_desc' },
        { input: 'input_sender_bank', preview: 'prev_sender_bank' },
        { input: 'input_sender_name', preview: 'prev_sender_name' },
        { input: 'input_sender_acc', preview: 'prev_sender_acc' },
        { input: 'input_receiver_bank', preview: 'prev_receiver_bank' },
        { input: 'input_receiver_acc', preview: 'prev_receiver_acc' },
        { input: 'input_date', preview: 'prev_date' },
        { input: 'input_signer', preview: 'prev_signer' },
    ];

    textMappings.forEach(map => {
        const inputEl = document.getElementById(map.input);
        const previewEl = document.getElementById(map.preview);
        if (inputEl && previewEl) {
            inputEl.addEventListener('input', (e) => {
                previewEl.innerText = e.target.value;
            });
        }
    });

    const recipientInput = document.getElementById('input_recipient');
    const receiverNameInput = document.getElementById('input_receiver_name');
    const receiverNamePrev = document.getElementById('prev_receiver_name');

    if (recipientInput) {
        recipientInput.addEventListener('input', (e) => {
            const val = e.target.value;
            document.getElementById('prev_recipient').innerText = val;
            if (receiverNameInput) {
                receiverNameInput.value = val;
                if (receiverNamePrev) receiverNamePrev.innerText = val;
            }
        });
    }
    if (receiverNameInput && receiverNamePrev) {
        receiverNameInput.addEventListener('input', (e) => {
            receiverNamePrev.innerText = e.target.value;
        });
    }
}

function setupItemListeners() {
    for (let i = 1; i <= 5; i++) {
        const descInput = document.getElementById(`input_desc_${i}`);
        const descPreview = document.getElementById(`prev_desc_${i}`);
        if (descInput && descPreview) {
            descInput.addEventListener('input', (e) => descPreview.innerText = e.target.value);
        }
    }
    for (let i = 1; i <= 5; i++) {
        const amtInput = document.getElementById(`input_amount_${i}`);
        if (amtInput) amtInput.addEventListener('input', updateFinancials);
    }
}

function setupFileHandlers() {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    if (!dropZone || !fileInput) return;

    fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('bg-blue-50', 'border-blue-500');
    });
    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('bg-blue-50', 'border-blue-500');
    });
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('bg-blue-50', 'border-blue-500');
        handleFiles(e.dataTransfer.files);
    });

    document.addEventListener('paste', (e) => {
        const items = e.clipboardData.items;
        const files = [];
        for (let i = 0; i < items.length; i++) {
            if (items[i].kind === 'file') {
                files.push(items[i].getAsFile());
            }
        }
        if (files.length > 0) handleFiles(files);
    });
}

async function handleFiles(fileList) {
    if (!fileList || fileList.length === 0) return;
    for (const file of fileList) {
        if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
            alert(`File type not supported: ${file.name}`);
            continue;
        }
        const buffer = await file.arrayBuffer();
        attachments.push({
            id: Date.now() + Math.random().toString(36).substr(2, 9),
            name: file.name || 'Pasted File',
            type: file.type,
            data: buffer,
            size: file.size
        });
    }
    renderAttachments();
}

function renderAttachments() {
    const list = document.getElementById('attachments-list');
    if (!list) return;
    list.innerHTML = '';
    attachments.forEach((att) => {
        const div = document.createElement('div');
        div.className = 'flex justify-between items-center p-2 bg-slate-100 rounded text-xs animate-in fade-in duration-200';
        const iconInfo = att.type === 'application/pdf' ? '📄 PDF' : '🖼️ IMG';
        div.innerHTML = `
            <div class="flex items-center gap-2 overflow-hidden mr-2">
                <span class="font-bold whitespace-nowrap">${iconInfo}</span>
                <span class="truncate" title="${att.name}">${att.name}</span>
                <span class="text-gray-500 flex-shrink-0">(${(att.size / 1024).toFixed(1)} KB)</span>
            </div>
            <button type="button" onclick="removeAttachment('${att.id}')" class="text-red-500 hover:text-red-700 font-bold px-2 py-1">Hapus</button>
        `;
        list.appendChild(div);
    });
}

window.removeAttachment = function (id) {
    attachments = attachments.filter(a => a.id !== id);
    renderAttachments();
};

let currentItems = 2;
window.addNextItem = function () {
    if (currentItems < 5) {
        currentItems++;
        const group = document.getElementById(`group_${currentItems}`);
        if (group) group.classList.remove('hidden');
        updateFinancials();
    }
};

function updateFinancials() {
    let total = 0;
    for (let i = 1; i <= 5; i++) {
        const inputEl = document.getElementById(`input_amount_${i}`);
        const previewEl = document.getElementById(`prev_item_nominal_${i}`);
        const rowEl = document.getElementById(`row_${i}`);
        let val = parseInt(inputEl ? inputEl.value : 0) || 0;
        if (previewEl) previewEl.innerText = val.toLocaleString('id-ID');
        if (rowEl) {
            if (i <= currentItems) {
                rowEl.classList.remove('hidden');
                rowEl.style.display = 'flex';
            } else {
                rowEl.classList.add('hidden');
                rowEl.style.display = 'none';
            }
        }
        if (i <= currentItems) total += val;
    }
    const totalFormatted = total.toLocaleString('id-ID');
    document.getElementById('prev_total').innerText = totalFormatted;
    document.getElementById('prev_amount').innerText = totalFormatted;
    const terbilangText = capitalizeWords(terbilang(total)).trim() || "Nol";
    document.getElementById('prev_terbilang').innerText = `# ${terbilangText} Rupiah #`;
}

function capitalizeWords(str) { return str.replace(/\b\w/g, l => l.toUpperCase()); }

function terbilang(angka) {
    angka = Math.abs(angka);
    const bilangan = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'];
    let temp = '';
    if (angka < 12) temp = " " + bilangan[angka];
    else if (angka < 20) temp = terbilang(angka - 10) + " Belas";
    else if (angka < 100) temp = terbilang(Math.floor(angka / 10)) + " Puluh" + terbilang(angka % 10);
    else if (angka < 200) temp = " Seratus" + terbilang(angka - 100);
    else if (angka < 1000) temp = terbilang(Math.floor(angka / 100)) + " Ratus" + terbilang(angka % 100);
    else if (angka < 2000) temp = " Seribu" + terbilang(angka - 1000);
    else if (angka < 1000000) temp = terbilang(Math.floor(angka / 1000)) + " Ribu" + terbilang(angka % 1000);
    else if (angka < 1000000000) temp = terbilang(Math.floor(angka / 1000000)) + " Juta" + terbilang(angka % 1000000);
    else if (angka < 1000000000000) temp = terbilang(Math.floor(angka / 1000000000)) + " Miliar" + terbilang(angka % 1000000000);
    return temp;
}

async function generatePDF() {
    const element = document.getElementById('print-area');
    const btn = document.querySelector('button[onclick="generatePDF()"]');
    const oldText = btn.innerText;
    btn.innerText = "Processing...";
    btn.disabled = true;

    try {
        await new Promise(resolve => setTimeout(resolve, 500));

        const opt = {
            margin: [0, 0, 0, 0],
            filename: 'temp.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            enableLinks: false,
            html2canvas: {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                logging: false,
                scrollY: 0,
                scrollX: 0,
                backgroundColor: '#ffffff',
                letterRendering: true,
                removeContainer: false,
                onclone: (clonedDoc, clonedElement) => {
                    // Hide sidebar and other non-printable elements
                    const sidebar = clonedDoc.getElementById('sidebar');
                    const headerEl = clonedDoc.querySelector('header');
                    const buttons = clonedDoc.querySelectorAll('button');
                    const printContainer = clonedDoc.getElementById('print_container');
                    const body = clonedDoc.body;
                    
                    // Setup body and html for print
                    if (body) {
                        body.style.margin = '0';
                        body.style.padding = '0';
                        body.style.background = '#ffffff';
                    }
                    const htmlEl = clonedDoc.documentElement;
                    if (htmlEl) {
                        htmlEl.style.margin = '0';
                        htmlEl.style.padding = '0';
                        htmlEl.style.background = '#ffffff';
                    }
                    
                    if (sidebar) sidebar.style.display = 'none';
                    if (headerEl) headerEl.style.display = 'none';
                    buttons.forEach(btn => btn.style.display = 'none');
                    
                    if (printContainer) {
                        printContainer.style.padding = '0';
                        printContainer.style.margin = '0';
                        printContainer.style.background = '#ffffff';
                        printContainer.style.display = 'flex';
                        printContainer.style.justifyContent = 'center';
                        printContainer.style.alignItems = 'flex-start';
                    }
                    
                    // Ensure print-area maintains its exact original styling
                    const el = clonedDoc.getElementById('print-area');
                    if (el) {
                        // Preserve all original styles exactly as in preview
                        // Use mm units as defined in CSS to maintain consistency
                        el.style.margin = '0 auto';
                        el.style.padding = '15mm';
                        el.style.width = '210mm';
                        el.style.height = '296mm';
                        el.style.background = 'white';
                        el.style.boxShadow = 'none';
                        el.style.boxSizing = 'border-box';
                        el.style.display = 'flex';
                        el.style.flexDirection = 'column';
                        el.style.overflow = 'visible';
                        el.style.position = 'relative';
                        el.style.pageBreakInside = 'avoid';
                        
                        // Ensure parent container doesn't clip content
                        if (printContainer) {
                            printContainer.style.padding = '0';
                            printContainer.style.margin = '0';
                            printContainer.style.overflow = 'visible';
                            printContainer.style.width = 'auto';
                            printContainer.style.height = 'auto';
                            printContainer.style.minHeight = 'auto';
                        }
                        
                        // Ensure all hidden rows remain hidden exactly as in preview
                        for (let i = 1; i <= 5; i++) {
                            const row = clonedDoc.getElementById(`row_${i}`);
                            if (row) {
                                const originalRow = document.getElementById(`row_${i}`);
                                if (originalRow) {
                                    const isHidden = originalRow.classList.contains('hidden') || 
                                                   originalRow.style.display === 'none' || 
                                                   window.getComputedStyle(originalRow).display === 'none';
                                    if (isHidden) {
                                        row.style.display = 'none';
                                    } else {
                                        row.style.display = 'flex';
                                    }
                                }
                            }
                        }
                        
                        // Ensure all group elements are properly hidden
                        for (let i = 3; i <= 5; i++) {
                            const group = clonedDoc.getElementById(`group_${i}`);
                            if (group) {
                                const originalGroup = document.getElementById(`group_${i}`);
                                if (originalGroup && originalGroup.classList.contains('hidden')) {
                                    group.style.display = 'none';
                                }
                            }
                        }
                    }
                }
            },
            jsPDF: { 
                unit: 'mm', 
                format: [210, 297],
                orientation: 'portrait',
                compress: true
            },
            pagebreak: { mode: 'avoid-all' }
        };

        const worker = html2pdf().set(opt).from(element).toPdf();
        const receiptPdfBytes = await worker.output('arraybuffer');

        const { PDFDocument } = PDFLib;
        const pdfDoc = await PDFDocument.load(receiptPdfBytes);

        // Ensure receipt is exactly 1 page
        while (pdfDoc.getPageCount() > 1) {
            pdfDoc.removePage(pdfDoc.getPageCount() - 1);
        }

        for (const att of attachments) {
            try {
                if (att.type === 'application/pdf') {
                    const srcDoc = await PDFDocument.load(att.data);
                    const copiedPages = await pdfDoc.copyPages(srcDoc, srcDoc.getPageIndices());
                    copiedPages.forEach((page) => pdfDoc.addPage(page));
                } else if (att.type.startsWith('image/')) {
                    let image;
                    if (att.type === 'image/png') image = await pdfDoc.embedPng(att.data);
                    else image = await pdfDoc.embedJpg(att.data);

                    const page = pdfDoc.addPage([595.28, 841.89]);
                    const { width, height } = page.getSize();
                    const imgDims = image.scaleToFit(width - 80, height - 80);
                    page.drawImage(image, {
                        x: (width - imgDims.width) / 2,
                        y: (height - imgDims.height) / 2,
                        width: imgDims.width,
                        height: imgDims.height,
                    });
                }
            } catch (err) {
                console.error(`Error adding attachment:`, err);
            }
        }

        // Generate Filename: SWS_[Recipient]_[DDMMYY]_[Total].pdf
        const dateVal = document.getElementById('input_date').value;
        const totalVal = document.getElementById('prev_total').innerText;
        const recipientVal = document.getElementById('input_recipient').value || "Unnamed";

        let ddmmyy = "";
        const dateMatch = dateVal.match(/(\d+)\s+(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)\s+(\d+)/i);
        if (dateMatch) {
            const day = dateMatch[1].padStart(2, '0');
            const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
            const monthIdx = months.findIndex(m => m.toLowerCase() === dateMatch[2].toLowerCase()) + 1;
            const month = monthIdx.toString().padStart(2, '0');
            const year = dateMatch[3].slice(-2);
            ddmmyy = `${day}${month}${year}`;
        } else {
            const now = new Date();
            ddmmyy = String(now.getDate()).padStart(2, '0') + String(now.getMonth() + 1).padStart(2, '0') + String(now.getFullYear()).slice(-2);
        }

        const cleanRecipient = recipientVal.replace(/[\\/:*?"<>|]/g, '');
        const filename = `SWS_${cleanRecipient}_${ddmmyy}_Rp${totalVal}.pdf`;

        const pdfBytes = await pdfDoc.save();
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);

    } catch (err) {
        console.error(err);
        alert("Gagal generate PDF: " + err.message);
    } finally {
        btn.innerText = oldText;
        btn.disabled = false;
    }
}
