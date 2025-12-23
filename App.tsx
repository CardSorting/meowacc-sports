import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Storefront from './components/Storefront';
import AdminLayout from './components/Admin/AdminLayout';
import AdminLogin from './components/Admin/AdminLogin';
import AdminDashboard from './components/Admin/AdminDashboard';
import ArtifactList from './components/Admin/ArtifactList';
import PostList from './components/Admin/PostList';
import { ArtifactEditorPage, PostEditorPage } from './components/Admin/EditorWrappers';
import PrintfulSync from './components/Admin/PrintfulSync';
import PrintfulProductCreator from './components/Admin/PrintfulProductCreator';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="artifacts" element={<ArtifactList />} />
          <Route path="artifacts/new" element={<ArtifactEditorPage />} />
          <Route path="artifacts/:id" element={<ArtifactEditorPage />} />
          <Route path="posts" element={<PostList />} />
          <Route path="posts/new" element={<PostEditorPage />} />
          <Route path="posts/:slug" element={<PostEditorPage />} />
          <Route path="printful-sync" element={<PrintfulSync />} />
          <Route path="printful/create" element={<PrintfulProductCreator />} />
        </Route>

        {/* Public Shop Routes - Catch all for Storefront SPA */}
        <Route path="/*" element={<Storefront />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;