import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import CertificateCard from './CertificateCard';
import CertificateModal from './CertificateModal';

const certificates = [];

export default function Certificates() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });
  const [selectedIndex, setSelectedIndex] = useState(null);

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
          >
            <CertificateCard
              cert={cert}
              index={i}
              onClick={() => setSelectedIndex(i)}
            />
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      {selectedIndex !== null && (
        <CertificateModal
          certificates={certificates}
          currentIndex={selectedIndex}
          onClose={() => setSelectedIndex(null)}
          onNavigate={(idx) => setSelectedIndex(idx)}
        />
      )}

      {/* Separator */}
      <div className="separator" style={{ marginTop: '5rem' }} />
    </section>
  );
}