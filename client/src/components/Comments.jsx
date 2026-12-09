import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import API_URL from '../config/api';
import { toast } from 'react-toastify';
import { timeAgo } from '../utils/news';
import './Comments.css';

const Comments = ({ newsId }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        try {
            const storedUser = localStorage.getItem('user');
            setUser(storedUser ? JSON.parse(storedUser) : null);
        } catch {
            setUser(null);
        }

        const fetchComments = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${API_URL}/api/comments/${newsId}`);
                setComments(res.data);
            } catch (err) {
                console.error('Error fetching comments:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchComments();
    }, [newsId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) return;
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            // The server takes the name from the login, so only the text is needed
            const res = await axios.post(`${API_URL}/api/comments`, { newsId, content: newComment });
            setComments([res.data, ...comments]);
            setNewComment('');
            toast.success('તમારી ટિપ્પણી ઉમેરાઈ ગઈ');
        } catch (err) {
            console.error('Error adding comment:', err);
            toast.error(err.response?.data?.message || 'ટિપ્પણી ઉમેરાઈ નહીં. ફરી પ્રયાસ કરો.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section className="comments" aria-labelledby="comments-title">
            <h2 id="comments-title" className="comments-title">
                ટિપ્પણીઓ {comments.length > 0 && <span className="comments-count">{comments.length}</span>}
            </h2>

            {user ? (
                <form onSubmit={handleSubmit} className="comment-form">
                    <label htmlFor="comment-text" className="sr-only">તમારી ટિપ્પણી</label>
                    <textarea
                        id="comment-text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="આ સમાચાર વિશે તમારો મત લખો"
                        rows="3"
                        maxLength={2000}
                    />
                    <div className="comment-form-foot">
                        <span className="comment-as">{user.username} તરીકે</span>
                        <button type="submit" className="btn btn-primary" disabled={submitting || !newComment.trim()}>
                            {submitting ? 'મોકલાઈ રહી છે…' : 'ટિપ્પણી મોકલો'}
                        </button>
                    </div>
                </form>
            ) : (
                <p className="comment-login">
                    ટિપ્પણી લખવા <Link to="/login">લૉગિન કરો</Link>.
                </p>
            )}

            <div className="comments-list">
                {loading ? (
                    <p className="comments-note">ટિપ્પણીઓ લોડ થઈ રહી છે…</p>
                ) : comments.length > 0 ? (
                    comments.map((comment) => (
                        <div key={comment._id} className="comment">
                            <span className="comment-avatar" aria-hidden="true">
                                {(comment.username || '?').trim().charAt(0).toUpperCase()}
                            </span>
                            <div className="comment-main">
                                <div className="comment-head">
                                    <span className="comment-author">{comment.username}</span>
                                    <time dateTime={comment.createdAt}>{timeAgo(comment.createdAt)}</time>
                                </div>
                                <p className="comment-text">{comment.content}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="comments-note">હજુ કોઈ ટિપ્પણી નથી.</p>
                )}
            </div>
        </section>
    );
};

export default Comments;
