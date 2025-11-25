import React from 'react';

const Modal = ({ isOpen, onClose, children }) => {
 if (!isOpen) return null;

  return (
    <div className="top-0 left-0 absolute bg-black/50 w-full h-screen z-99" onClick={onClose}>
      <div className="flex justify-center items-center py-10" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export default Modal