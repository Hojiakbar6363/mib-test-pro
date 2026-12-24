import { useState } from 'react';
import { addQuestions } from '../services/questions.js';
import { parseQuestionFile } from '../utils/validate.js';

export default function QuestionForm({ source, onDone }) {
  const [type, setType] = useState('tests');
  const [text, setText] = useState('');
  const [options, setOptions] = useState(['', '', '', '']);
  const [correct, setCorrect] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [keywords, setKeywords] = useState('');
  const [error, setError] = useState('');

  const save = () => {
    const q = type === 'tests'
      ? { text, options, correct, explanation, source }
      : { text, modelAnswer: explanation, keywords: keywords.split(',').map((k) => k.trim()).filter(Boolean), source };
    try {
      const data = { [type]: [q] };
      parseQuestionFile(JSON.stringify(data));
      addQuestions(data);
      onDone();
    } catch (e) { setError(e.message); }
  };

  return (
    <div className="card stack">
      <div className="chips">
        <button className={type === 'tests' ? 'on' : ''} onClick={() => setType('tests')}>Test</button>
        <button className={type === 'written' ? 'on' : ''} onClick={() => setType('written')}>Yozma</button>
      </div>
      <label>Savol<textarea rows="3" value={text} onChange={(e) => setText(e.target.value)} /></label>
      {type === 'tests' && options.map((o, i) => (
        <div className="row" key={i}>
          <input type="radio" name="correct" checked={correct === i} onChange={() => setCorrect(i)} aria-label={`${i + 1}-variant to‘g‘ri`} />
          <input value={o} placeholder={`${'ABCD'[i]} variant`} onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))} />
        </div>
      ))}
      <label>{type === 'tests' ? 'Tushuntirish' : 'Namunaviy javob'}<textarea rows="3" value={explanation} onChange={(e) => setExplanation(e.target.value)} /></label>
      {type === 'written' && <label>Kalit so‘zlar (vergul bilan)<input value={keywords} onChange={(e) => setKeywords(e.target.value)} /></label>}
      {error && <p className="error">{error}</p>}
      <button className="btn gold" onClick={save}>Saqlash</button>
      <button className="link" onClick={onDone}>Bekor qilish</button>
    </div>
  );
}
