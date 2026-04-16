import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './ExerciseDetail.css';

const DIFFICULTY_LABELS = { beginner: 'Начинаещ', intermediate: 'Среден', advanced: 'Напреднал' };

export default function ExerciseDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const exercise = location.state?.exercise;
  const groupName = location.state?.groupName || 'Упражнения';
  const [activeTab, setActiveTab] = useState('description');

  if (!exercise) return (
    <div className="detail-page">
      <Navbar />
      <div className="detail-not-found">
        <p>Упражнението не е намерено.</p>
        <button className="btn btn-primary" onClick={() => navigate('/home')}>Начало</button>
      </div>
    </div>
  );

  const API_BASE = 'http://localhost:5000';

  return (
    <div className="detail-page">
      <Navbar />
      <main className="detail-main">
        <div className="breadcrumb">
          <button onClick={() => navigate('/home')} className="breadcrumb-link">Начало</button>
          <span className="breadcrumb-sep">›</span>
          <button onClick={() => navigate(-1)} className="breadcrumb-link">{groupName}</button>
          <span className="breadcrumb-sep">›</span>
          <span className="breadcrumb-current">{exercise.nameBg}</span>
        </div>

        <div className="detail-content">
          <div className="detail-media">
            <div className="media-tabs">
              <button className={`media-tab ${activeTab === 'description' ? 'active' : ''}`} onClick={() => setActiveTab('description')}>📋 Описание</button>
              {exercise.imagePath && <button className={`media-tab ${activeTab === 'image' ? 'active' : ''}`} onClick={() => setActiveTab('image')}>🖼 Снимка</button>}
              {exercise.videoPath && <button className={`media-tab ${activeTab === 'video' ? 'active' : ''}`} onClick={() => setActiveTab('video')}>▶ Видео</button>}
            </div>

            <div className="media-content">
              {activeTab === 'image' && exercise.imagePath && (
                <div className="media-image-wrap fade-in-up">
                  <img src={`${API_BASE}${exercise.imagePath}`} alt={exercise.nameBg} className="detail-image"
                    onError={(e) => { e.target.parentElement.innerHTML = '<div class="media-placeholder"><span>🖼</span><p>Снимката не е налична</p></div>'; }} />
                </div>
              )}
              {activeTab === 'video' && exercise.videoPath && (
                <div className="media-video-wrap fade-in-up">
                  <video controls className="detail-video" src={`${API_BASE}${exercise.videoPath}`}
                    onError={(e) => { e.target.parentElement.innerHTML = '<div class="media-placeholder"><span>▶</span><p>Видеото не е налично</p></div>'; }}>
                    Браузърът ви не поддържа видео.
                  </video>
                </div>
              )}
              {activeTab === 'description' && (
                <div className="media-description-content fade-in-up">
                  <div className="how-to-title">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
                    </svg>
                    Как се изпълнява
                  </div>
                  <p className="detail-description">{exercise.description}</p>
                </div>
              )}
            </div>

            <button className="back-btn-detail" onClick={() => navigate(-1)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Назад към {groupName}
            </button>
          </div>

          <div className="detail-info">
            <div className="detail-badges">
              <span className={`badge badge-${exercise.difficulty}`}>{DIFFICULTY_LABELS[exercise.difficulty]}</span>
              {exercise.videoPath && <span className="badge" style={{ background: '#E8F0DC', color: 'var(--olive)' }}>▶ Видео</span>}
              {exercise.imagePath && <span className="badge" style={{ background: '#F5EDE0', color: '#B8733A' }}>🖼 Снимка</span>}
            </div>

            <h1 className="detail-title">{exercise.nameBg}</h1>
            <p className="detail-name-en">{exercise.name}</p>

            <div className="detail-target-card">
              <div className="detail-target-label">Целева мускулна зона</div>
              <div className="detail-target-value">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>
                </svg>
                {exercise.targetArea}
              </div>
            </div>

            <div className="detail-instructions">
              <h3 className="instructions-title">Инструкции</h3>
              <div className="instructions-steps">
                {exercise.description.split('. ').filter(s => s.trim()).map((sentence, i) => (
                  <div key={i} className="instruction-step">
                    <span className="step-num">{i + 1}</span>
                    <p>{sentence.trim()}{!sentence.endsWith('.') ? '.' : ''}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="detail-media-buttons">
              {exercise.imagePath && <button className={`btn ${activeTab === 'image' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('image')}>🖼 Виж снимка</button>}
              {exercise.videoPath && <button className={`btn ${activeTab === 'video' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setActiveTab('video')}>▶ Гледай видео</button>}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
