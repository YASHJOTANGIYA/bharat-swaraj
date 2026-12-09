import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Plus, X, Upload, Calendar, Share2, Trash2 } from 'lucide-react';
import API_URL, { authHeaders, handleExpiredSession } from '../config/api';
import './EContent.css';
import './econtent-delete.css';
import PDFViewerModal from '../components/PDFViewerModal';

const EContent = () => {
    const { city } = useParams();
    const [eContents, setEContents] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    // Form State
    const [title, setTitle] = useState('');
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    // PDF Viewer State
    const [selectedPdf, setSelectedPdf] = useState(null);
    const [pdfTitle, setPdfTitle] = useState('');

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        fetchEContents();
    }, [city]);

    const fetchEContents = async () => {
        try {
            const response = await fetch(`${API_URL}/api/econtent/${city}`);
            if (response.ok) {
                const data = await response.json();
                setEContents(data);
            }
        } catch (error) {
            console.error('Error fetching e-content:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            if (selectedFile.size > 10 * 1024 * 1024) { // 10MB limit
                alert('File is too large. Maximum size is 10MB for the free tier.');
                e.target.value = ''; // Reset input
                return;
            }
            setFile(selectedFile);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file || !title) return;

        setUploading(true);
        try {
            // 1. Upload PDF
            const formData = new FormData();
            formData.append('image', file); // Using 'image' key as per upload route config

            const uploadRes = await fetch(`${API_URL}/api/upload`, {
                method: 'POST',
                headers: authHeaders(),
                body: formData
            });

            if (uploadRes.status === 401) {
                handleExpiredSession();
                return;
            }
            if (!uploadRes.ok) {
                const errorData = await uploadRes.json();
                throw new Error(errorData.message || errorData.error || 'Upload failed');
            }
            const uploadData = await uploadRes.json();
            const pdfUrl = uploadData.imageUrl; // The route returns { imageUrl: ... }

            // 2. Create EContent Record
            const eContentRes = await fetch(`${API_URL}/api/econtent`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders()
                },
                body: JSON.stringify({
                    city,
                    title,
                    pdfUrl
                })
            });

            if (eContentRes.ok) {
                setShowAddModal(false);
                setTitle('');
                setFile(null);
                fetchEContents();
            } else {
                const errorData = await eContentRes.json();
                throw new Error(errorData.message || 'Failed to create e-content record');
            }
        } catch (error) {
            console.error('Error adding e-content:', error);
            alert(`Failed to add e-content: ${error.message}`);
        } finally {
            setUploading(false);
        }
    };

    const getFullPdfUrl = (url) => {
        if (!url) return '';

        let finalUrl = url;

        // Ensure HTTPS
        if (finalUrl.includes('cloudinary.com') && finalUrl.startsWith('http:')) {
            finalUrl = finalUrl.replace('http:', 'https:');
        }

        // Remove any injected transformations if they exist (just in case)
        if (finalUrl.includes('/fl_inline/')) {
            finalUrl = finalUrl.replace('/fl_inline/', '/');
        }
        if (finalUrl.includes('/fl_attachment/')) {
            finalUrl = finalUrl.replace('/fl_attachment/', '/');
        }

        // Fix legacy localhost URLs
        if (finalUrl.includes('localhost:5000')) {
            return finalUrl.replace('http://localhost:5000', API_URL);
        }
        // Handle relative paths
        if (!finalUrl.startsWith('http')) {
            return `${API_URL}${finalUrl}`;
        }
        return finalUrl;
    };

    const getThumbnailUrl = (pdfUrl) => {
        if (!pdfUrl) return '';
        // If it's a Cloudinary URL, we can generate a thumbnail
        if (pdfUrl.includes('cloudinary.com')) {
            // Insert transformation before 'v<version>' or before the filename if no version
            // Transformation: pg_1 (page 1), f_jpg (format jpg)
            const parts = pdfUrl.split('/upload/');
            if (parts.length === 2) {
                return `${parts[0]}/upload/pg_1,f_jpg/${parts[1]}`;
            }
        }
        // Fallback for non-Cloudinary URLs (show generic PDF icon)
        return null;
    };

    const handleOpenPdf = (url, title) => {
        const fullUrl = getFullPdfUrl(url);
        setSelectedPdf(fullUrl);
        setPdfTitle(title);
    };

    const sharePaper = async (item) => {
        const text = `${item.title} - ભારત સ્વરાજ ઈ-પેપર`;
        if (navigator.share) {
            try {
                await navigator.share({ title: text, url: item.pdfUrl });
            } catch {
                // reader closed the share sheet
            }
            return;
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${item.pdfUrl}`)}`, '_blank', 'noopener');
    };

    const handleDownload = async (e, url, title) => {
        e.stopPropagation();
        const fullUrl = getFullPdfUrl(url);

        try {
            // Fetch the file as a blob to bypass Cloudinary transformation restrictions
            const response = await fetch(fullUrl);
            if (!response.ok) throw new Error('Download failed');

            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = title ? `${title}.pdf` : 'document.pdf';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error('Download error:', error);
            // Fallback: just open in new tab with attachment flag to force download
            let downloadUrl = fullUrl;
            if (downloadUrl.includes('/upload/') && !downloadUrl.includes('/fl_attachment/')) {
                downloadUrl = downloadUrl.replace('/upload/', '/upload/fl_attachment/');
            }
            window.open(downloadUrl, '_blank');
        }
    };

    const handleDelete = async (id, title) => {
        if (!window.confirm(`Are you sure you want to delete "${title}"?`)) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/econtent/${id}`, {
                method: 'DELETE',
                headers: authHeaders()
            });

            if (response.status === 401) {
                handleExpiredSession();
                return;
            }
            if (response.ok) {
                alert('E-Content deleted successfully');
                fetchEContents(); // Refresh the list
            } else {
                alert('Failed to delete e-content');
            }
        } catch (error) {
            console.error('Error deleting e-content:', error);
            alert('Failed to delete e-content');
        }
    };

    return (
        <div className="econtent-page">
            <div className="econtent-header">
                <div>
                    <h1 className="econtent-city-title">{city.charAt(0).toUpperCase() + city.slice(1)} ઈ-પેપર</h1>
                    <p className="econtent-subtitle">ભારત સ્વરાજ સાપ્તાહિકના નવા અંક વાંચો</p>
                </div>
                {user?.role === 'admin' && (
                    <button className="add-econtent-btn" onClick={() => setShowAddModal(true)}>
                        <Plus size={20} />
                        Add E-Content
                    </button>
                )}
            </div>

            {loading ? (
                <div className="page-loader" role="status" aria-label="ઈ-પેપર લોડ થઈ રહ્યું છે"><div className="spinner"></div></div>
            ) : (
                <div className="econtent-grid">
                    {eContents.length > 0 ? (
                        eContents.map((item) => {
                            const thumbnailUrl = getThumbnailUrl(item.pdfUrl);
                            return (
                                <div key={item._id} className="econtent-card">
                                    <button type="button" className="econtent-thumbnail" onClick={() => handleOpenPdf(item.pdfUrl, item.title)} aria-label={`${item.title} વાંચો`}>
                                        {thumbnailUrl ? (
                                            <img
                                                src={thumbnailUrl}
                                                alt={item.title}
                                                className="pdf-thumbnail-img"
                                                onError={(e) => {
                                                    e.target.style.display = 'none'; // Hide if thumbnail fails
                                                    e.target.nextSibling.style.display = 'flex'; // Show fallback
                                                }}
                                            />
                                        ) : null}

                                        {/* Fallback / Overlay */}
                                        <div className={`pdf-icon-overlay ${thumbnailUrl ? 'has-thumbnail' : ''}`}>
                                            <FileText size={48} />
                                        </div>

                                        <div className="econtent-preview-placeholder">
                                            <span>વાંચો</span>
                                        </div>
                                    </button>

                                    <div className="econtent-info">
                                        <h3 className="econtent-title">{item.title}</h3>
                                        <div className="econtent-meta">
                                            <div className="econtent-date">
                                                <Calendar size={14} />
                                                {new Date(item.date).toLocaleDateString('gu-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                                            </div>
                                            <div className="econtent-actions">
                                                <button
                                                    className="econtent-share-btn"
                                                    onClick={(e) => handleDownload(e, item.pdfUrl, item.title)}
                                                    title="PDF ડાઉનલોડ કરો"
                                                    aria-label="PDF ડાઉનલોડ કરો"
                                                >
                                                    <Upload size={16} style={{ transform: 'rotate(180deg)' }} />
                                                </button>
                                                <button
                                                    className="econtent-share-btn"
                                                    onClick={() => sharePaper(item)}
                                                    title="શેર કરો"
                                                    aria-label="શેર કરો"
                                                >
                                                    <Share2 size={16} />
                                                </button>
                                                {user?.role === 'admin' && (
                                                    <button
                                                        className="econtent-delete-btn"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDelete(item._id, item.title);
                                                        }}
                                                        title="Delete E-Content"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <div className="no-content">
                            <h2>આ શહેરનું ઈ-પેપર હજુ ઉમેરાયું નથી</h2>
                            <p>બીજું શહેર પસંદ કરો અથવા થોડા સમય પછી ફરી જુઓ.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Add E-Content Modal */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Add New E-Content</h3>
                            <button className="close-btn" onClick={() => setShowAddModal(false)}>
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="add-econtent-form">
                            <div className="form-group">
                                <label>Title / Edition Name</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Morning Edition"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Upload PDF</label>
                                <div className="file-upload-wrapper">
                                    <input
                                        type="file"
                                        accept=".pdf"
                                        onChange={handleFileChange}
                                        id="pdf-upload"
                                        required
                                    />
                                    <label htmlFor="pdf-upload" className="file-upload-label">
                                        <Upload size={20} />
                                        {file ? file.name : "Choose PDF file"}
                                    </label>
                                </div>
                            </div>
                            <button type="submit" className="submit-btn" disabled={uploading}>
                                {uploading ? 'Uploading...' : 'Add E-Content'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* PDF Viewer Modal */}
            {selectedPdf && (
                <PDFViewerModal
                    url={selectedPdf}
                    title={pdfTitle}
                    onClose={() => setSelectedPdf(null)}
                />
            )}
        </div>
    );
};

export default EContent;
