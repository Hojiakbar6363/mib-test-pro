import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Course from './pages/Course.jsx';
import Study from './pages/Study.jsx';
import Articles from './pages/Articles.jsx';
import Home from './pages/Home.jsx';
import Laws, { DocumentView } from './pages/Laws.jsx';
import Mistakes from './pages/Mistakes.jsx';
import Results from './pages/Results.jsx';
import Test from './pages/Test.jsx';
import Upload from './pages/Upload.jsx';
import Written from './pages/Written.jsx';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="course" element={<Course />} />
          <Route path="study/:number" element={<Study />} />
          <Route path="test" element={<Test />} />
          <Route path="written" element={<Written />} />
          <Route path="laws" element={<Laws />} />
          <Route path="laws/:id" element={<DocumentView />} />
          <Route path="articles/:docId?/:number?" element={<Articles />} />
          <Route path="upload" element={<Upload />} />
          <Route path="results" element={<Results />} />
          <Route path="mistakes" element={<Mistakes />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
