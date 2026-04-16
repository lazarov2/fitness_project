import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import './Exercises.css';

const DIFFICULTY_LABELS = { beginner: 'Начинаещ', intermediate: 'Среден', advanced: 'Напреднал' };

export default function Exercises() {
  const { muscleGroupId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const groupName = location.state?.groupName || 'Упражнения';

  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchExercises = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/exercises/by-muscle-group/${muscleGroupId}`);
        setExercises(res.data);
      } catch {
        setError('Грешка при зареждане на упражненията.');
      } finally {
        setLoading(false);
      }
    };
    fetchExercises();
  }, [muscleGroupId]);

  return (
    <div className="exercises-page">
      <Navbar />
      <main className="exercises-main">
        <div className="exercises-header">
          <button className="back-btn" onClick={() => navigate('/home')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            Назад
          </button>
          <div>
            <p className="exercises-category">Мускулна група</p>
            <h1 className="exercises-title">{groupName}</h1>
            {!loading && <p className="exercises-count">{exercises.length} упражнения</p>}
          </div>
        </div>

        {loading && <div className="exercises-loading"><div className="spinner"></div><p>Зареждане на упражненията...</p></div>}
        {error && <div className="alert alert-error">{error}</div>}

        {!loading && !error && (
          <div className="exercises-grid">
            {exercises.map((exercise, idx) => (
              <div
                key={exercise.id}
                className="exercise-card fade-in-up"
                style={{ animationDelay: `${idx * 0.08}s` }}
                onClick={() => navigate(`/exercise/${exercise.id}`, { state: { exercise, groupName } })}
              >
                <div className="exercise-image-wrap">
                  {exercise.imagePath ? (
                    <img
                      src={`http://localhost:5000${exercise.imagePath}`}
                      alt={exercise.nameBg}
                      className="exercise-img"
                      onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                    />
                  ) : null}
                  <div className="exercise-img-placeholder" style={{ display: exercise.imagePath ? 'none' : 'flex' }}>
                    <span></span>
                  </div>
                  <span className={`badge badge-${exercise.difficulty} exercise-badge`}>
                    {DIFFICULTY_LABELS[exercise.difficulty] || exercise.difficulty}
                  </span>
                </div>
                <div className="exercise-card-body">
                  <div className="exercise-target">{exercise.targetArea}</div>
                  <h3 className="exercise-name">{exercise.nameBg}</h3>
                  <p className="exercise-name-en">{exercise.name}</p>
                  <p className="exercise-desc-preview">{exercise.description.slice(0, 100)}...</p>
                  <div className="exercise-card-footer">
                    <span className="exercise-media-icons">
                      {exercise.imagePath && <span title="Снимка">🖼</span>}
                      {exercise.videoPath && <span title="Видео">▶</span>}
                    </span>
                    <span className="exercise-more">Виж повече →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
