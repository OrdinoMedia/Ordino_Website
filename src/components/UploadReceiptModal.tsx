import { motion } from 'motion/react';
import { Button } from './ui/button';
import { X, Camera, Upload } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner@2.0.3';

interface UploadReceiptModalProps {
  onClose: () => void;
}

export function UploadReceiptModal({ onClose }: UploadReceiptModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handlePhotoCapture = () => {
    toast.success('Camera opened! In a real app, this would open your device camera to capture a receipt.');
    onClose();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      toast.success(`Selected: ${e.target.files[0].name}`);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      toast.success('Receipt uploaded successfully!', {
        description: `File: ${selectedFile.name}`
      });
      onClose();
    } else {
      toast.error('Please select a file first');
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 bottom-0 bg-black/50 flex items-center justify-center z-[9999]">
      <motion.div
        className="bg-white rounded-2xl shadow-xl w-[90%] max-w-md mx-4"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#686867]/10">
          <h2
            className="text-[#162a2c] text-[18px]"
            style={{
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              fontWeight: 700,
            }}
          >
            Upload Receipt
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#E9F0F1] flex items-center justify-center transition-colors"
          >
            <X className="size-5 text-[#686867]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p
            className="text-[#686867] text-[14px]"
            style={{
              fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
            }}
          >
            Choose how you'd like to add your receipt:
          </p>

          {/* Upload Options */}
          <div className="space-y-3">
            <Button
              className="w-full h-auto bg-white border border-[#686867]/20 hover:bg-[#E9F0F1] hover:border-[#686867] transition-colors py-4 flex items-center gap-3 justify-start"
              variant="outline"
              onClick={handlePhotoCapture}
            >
              <Camera className="size-6 text-[#686867]" />
              <div className="text-left">
                <p
                  className="text-[#162a2c] text-[14px]"
                  style={{
                    fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                    fontWeight: 600,
                  }}
                >
                  Take Photo
                </p>
                <p
                  className="text-[#686867] text-[12px]"
                  style={{
                    fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                  }}
                >
                  Use your camera to capture a receipt
                </p>
              </div>
            </Button>

            <div className="relative">
              <input
                type="file"
                id="receipt-upload"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label htmlFor="receipt-upload">
                <div className="w-full h-auto bg-white border border-[#686867]/20 hover:bg-[#E9F0F1] hover:border-[#686867] transition-colors py-4 px-3 flex items-center gap-3 cursor-pointer rounded-lg">
                  <Upload className="size-6 text-[#686867]" />
                  <div className="text-left flex-1">
                    <p
                      className="text-[#162a2c] text-[14px]"
                      style={{
                        fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      {selectedFile ? selectedFile.name : 'Choose File'}
                    </p>
                    <p
                      className="text-[#686867] text-[12px]"
                      style={{
                        fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                      }}
                    >
                      Select an image from your device
                    </p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {selectedFile && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-[#E9F0F1] rounded-lg"
            >
              <p
                className="text-[#162a2c] text-[12px]"
                style={{
                  fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
                }}
              >
                File selected: <span className="font-semibold">{selectedFile.name}</span>
              </p>
            </motion.div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-[#686867]/10">
          <Button
            variant="outline"
            className="flex-1 border-[#686867]/20 hover:bg-[#E9F0F1]"
            onClick={onClose}
          >
            <span
              style={{
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              }}
            >
              Cancel
            </span>
          </Button>
          <Button
            className="flex-1 bg-[#5e6c5b] hover:bg-[#4a5647] text-white"
            onClick={handleUpload}
            disabled={!selectedFile}
          >
            <span
              style={{
                fontFamily: "'Helvetica World', 'Helvetica', sans-serif",
              }}
            >
              Upload
            </span>
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
