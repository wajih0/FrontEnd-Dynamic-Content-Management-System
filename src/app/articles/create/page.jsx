'use client';
import { useRouter } from 'next/navigation';
import ArticleForm from '../../../components/ArticleForm';
import { createArticle } from '../../../lib/api';


export default function CreateArticlePage() {
  const router = useRouter();

  const handleCreate = async (data) => {
    const token = localStorage.getItem('accessToken');
    try {
      await createArticle(token, data);
      alert('Article created successfully!');
      router.push('/');
    } catch (err) {
      alert('Error creating article');
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Create New Article</h1>
      <ArticleForm onSubmit={handleCreate} />
    </div>
  );
}
