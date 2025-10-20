'use client';
import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { deleteArticle, fetchArticles } from '../lib/api';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const [articles, setArticles] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

   useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser(payload);
      fetchArticles(token)
        .then(data => {
          // Vérifie que data est bien un tableau
          if (Array.isArray(data)) setArticles(data);
          else setArticles([]); // si c’est une erreur, on vide
        })
        .catch(() => setArticles([]));
    } else {
      setArticles([]); // pas de token → pas d’articles
    }
  }, []);
  return (
    <>
      <Navbar />
      <main className="p-4">
    


        {articles.map(a => (
          <div key={a.id} className="border p-4 mb-2">
            <h2 className="font-bold">{a.title}</h2>
            <p>{a.content || 'Aucun contenu disponible'}</p>
            <p>Status: {a.isPublished ? 'Published' : 'Unpublished'}</p>
            {user?.role === 'ADMIN' && (
              <div className="flex gap-2 mt-2">
                   <button
      onClick={() => router.push(`/articles/edit/${a.id}`)}
      className="bg-yellow-500 text-white px-2 rounded"
    >
      Edit
    </button>
  <button
          className="bg-red-500 text-white px-2 rounded"
          onClick={async () => {
            try {
              await deleteArticle(a.id); // juste l'id
              alert('Article deleted!');
              // Mise à jour du state pour éviter reload complet
              setArticles(prev => prev.filter(article => article.id !== a.id));
            } catch (err: any) {
              alert(err.message);
            }
          }}
        >
          Delete
        </button>

              </div>
            )}
          </div>
        ))}
      </main>
    </>
  );
}
