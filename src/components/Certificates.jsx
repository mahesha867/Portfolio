import { useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import CertificateCard from './CertificateCard';
import CertificateModal from './CertificateModal';

const certificates = [
  { id: 1, title: 'Expedition 404 at CIT', image: '/assets/certificates/cert1.jpeg' },
  { id: 2, title: 'Edge AI Workshop', image: '/assets/certificates/cert2.png' },
  { id: 3, title: 'SRM Hackathon Finals', image: '/assets/certificates/cert3.jpg' },
  { id: 4, title: 'Getting started with UiPath Studio Web', image: '/assets/certificates/cert4.png' },
  { id: 5, title: 'Variables and Arguments of Studio Web', image: '/assets/certificates/cert5.png' },
  { id: 6, title: 'Control Flow in Studio Web', image: '/assets/certificates/cert6.png' },
  { id: 7, title: 'User Interface Automation with Studio Web', image: '/assets/certificates/cert7.png' },
  { id: 8, title: 'MongoDB Basics', image: '/assets/certificates/cert8.jpg' },
  { id: 9, title: 'RAG with MongoDB', image: '/assets/certificates/cert9.jpg' },
  { id: 10, title: 'Vector Searh Fundamentals', image: '/assets/certificates/cert10.jpg' },
  { id: 11, title: 'AI Agents with MongoDB', image: '/assets/certificates/cert11.jpg' },
  { id: 12, title: 'AI Data Strategy with MongoDB', image: '/assets/certificates/cert12.jpg' },
];

export default function Certificates() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  const [selectedIndex, setSelectedIndex] = useState(null);

  const handleHover = (index) => {
    if (certificates[index]?.image) {
      const img = new Image();
      img.src = certificates[index].image;
    }
  };

  return (
    <section id="certificates" className="section" ref={ref}>
      <motion.p
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.6 }}
        className="text-section-label"
        style={{ marginBottom: '2rem' }}
      >
        05 — CERTIFICATES
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="text-section-title"
        style={{ marginBottom: '3.5rem' }}
      >
        Proof of learning.
      </motion.h2>

      <div className="cert-grid">
        {certificates.map((cert, i) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.05 }}
            onMouseEnter={() => handleHover(i)}
          >
            <CertificateCard
              cert={cert}
              index={i}
              onClick={() => setSelectedIndex(i)}
            />
          </motion.div>
        ))}
      </div>

      {/* Modal with AnimatePresence */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <CertificateModal
            certificates={certificates}
            currentIndex={selectedIndex}
            onClose={() => setSelectedIndex(null)}
            onNavigate={(idx) => setSelectedIndex(idx)}
          />
        )}
      </AnimatePresence>

      {/* Separator */}
      <div className="separator" style={{ marginTop: '5rem' }} />
    </section>
  );
}