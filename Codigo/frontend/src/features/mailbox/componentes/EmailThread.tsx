import { useState } from 'react';
import { Calendar, ArrowLeft, Printer } from 'lucide-react';
import '../styles/EmailThread.css';

export function EmailThread({ email }) {
    const [isExpanded, setIsExpanded] = useState(false);

    const getInitials = (name) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    const getAvatarColor = (name) => {
        const colors = ['#E8EDF5', '#F5E8ED', '#E8F5F0', '#FCF3E1', '#F0E8F5'];
        const index = name.charCodeAt(0) % colors.length;
        return colors[index];
    };

    return (
        <div className="email-thread">
            <div 
                className="email-header"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="email-sender-info">
                    <div 
                        className="email-avatar"
                        style={{ backgroundColor: getAvatarColor(email.sender) }}
                    >
                        {getInitials(email.sender)}
                    </div>
                    <div className="email-details">
                        <div className="email-sender-label">{email.senderLabel}</div>
                        <div className="email-subject">{email.subject}</div>
                    </div>
                </div>
                <div className="email-meta">
                    <div className="email-date">{email.date}</div>
                    <button 
                        className={`expand-btn ${isExpanded ? 'expanded' : ''}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            setIsExpanded(!isExpanded);
                        }}
                    >
                        ▼
                    </button>
                </div>
            </div>

            {isExpanded && (
                <div className="email-content">
                    <div className="email-body">
                        {email.greeting && (
                            <p className="greeting">{email.greeting}</p>
                        )}
                        
                        {email.body && (
                            <p className="body-text">{email.body}</p>
                        )}

                        {email.highlights && (
                            <div className="highlights">
                                <p className="highlights-title">{email.highlightsTitle}</p>
                                <ul>
                                    {email.highlights.map((highlight, idx) => (
                                        <li key={idx}>{highlight}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {email.additionalInfo && (
                            <p className="additional-info">{email.additionalInfo}</p>
                        )}

                        {email.signature && (
                            <div className="signature">
                                <p className="signature-name">{email.signature.name}</p>
                                <p className="signature-title">{email.signature.title}</p>
                            </div>
                        )}
                    </div>

                    {email.attachments && email.attachments.length > 0 && (
                        <div className="attachments">
                            <p className="attachments-label">ANEXOS ({email.attachments.length})</p>
                            <div className="attachments-list">
                                {email.attachments.map((attachment, idx) => (
                                    <div key={idx} className="attachment-item">
                                        <span className="attachment-icon">📄</span>
                                        <span className="attachment-name">{attachment.name}</span>
                                        <span className="attachment-size">{attachment.size}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {email.viewedBy && (
                        <div className="viewed-info">
                            <div className="viewed-left">
                                <div className="viewed-avatars">
                                    {email.viewedBy.avatars && email.viewedBy.avatars.map((avatar, idx) => (
                                        <div 
                                            key={idx} 
                                            className="small-avatar"
                                            style={{ backgroundColor: avatar.color }}
                                            title={avatar.name}
                                        >
                                            {avatar.initials}
                                        </div>
                                    ))}
                                </div>
                                <span className="viewed-text">
                                    {email.viewedBy.text}
                                </span>
                            </div>
                            <button className="action-btn-primary">
                                <Calendar size={16} />
                                Agendar Reunião
                            </button>
                            {email.actions && (
                                <div className="email-actions">
                                    <button className="action-btn-icon">
                                        <ArrowLeft size={16} />
                                    </button>
                                    <button className="action-btn-icon">
                                        <Printer size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
