import { QRCodeSVG } from 'qrcode.react';
import { Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { buildJoinUrl, QR_SIZE } from '../utils/qrGenerator';

export default function QRCodeDisplay({ joinToken }) {
  if (!joinToken) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-2xl text-center">
        <p className="text-gray-500">No join token available</p>
      </div>
    );
  }

  const joinUrl = buildJoinUrl(joinToken);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      toast.success('Join URL copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy URL');
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-4">
      <QRCodeSVG
        value={joinUrl}
        size={QR_SIZE}
        bgColor="#ffffff"
        fgColor="#000000"
        level="H"
      />
      <div className="text-center w-full">
        <p className="text-sm text-gray-600 mb-2">Or enter this URL manually:</p>
        <p className="text-xs text-gray-800 font-mono break-all bg-gray-100 p-2 rounded">
          {joinUrl}
        </p>
      </div>
      <button
        onClick={handleCopyUrl}
        className="flex items-center gap-2 bg-quiz-purple-600 hover:bg-quiz-purple-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
      >
        <Copy className="w-4 h-4" />
        Copy URL
      </button>
    </div>
  );
}
