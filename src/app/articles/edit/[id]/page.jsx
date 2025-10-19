'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ArticleForm from '../../../../components/ArticleForm';
import { getArticleById, updateArticle } from '../../../../lib/api';

export default function EditArticlePage() {
  const { id } = useParams();
  const router = useRouter();
  const [article, setArticle] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    getArticleById(id, token).then(setArticle).catch(() => alert('Error loading article'));
  }, [id]);

  const handleUpdate = async (data) => {
    const token = localStorage.getItem('accessToken');
    try {
      await updateArticle(token, id, data);
      alert('Article updated successfully!');
      router.push('/');
    } catch (err) {
      alert('Error updating article');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Edit Article</h1>
      {article && <ArticleForm initialData={article} onSubmit={handleUpdate} />}
    </div>
  );
}
