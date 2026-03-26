import axios from 'axios';

const CLOUDINARY_URL = 'https://api.cloudinary.com/v1_1/dujwlvqju/image/upload';
const CLOUDINARY_PRESET = 'upm_events';

export default function useCloudinary() {
  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_PRESET);

    try {
      const response = await axios.post(CLOUDINARY_URL, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data.secure_url;
    } catch (err) {
      console.error('Error uploading to Cloudinary:', err);
      throw new Error('Impossible d\'uploader l\'image vers Cloudinary.');
    }
  };

  return {
    uploadImage
  };
}
