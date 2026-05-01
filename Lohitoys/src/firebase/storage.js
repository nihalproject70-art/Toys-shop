import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from './config';

export const uploadImage = async (file, path = 'products') => {
  const timestamp = Date.now();
  const fileName = `${path}/${timestamp}_${file.name}`;
  const storageRef = ref(storage, fileName);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return { url: downloadURL, path: fileName };
};

export const deleteImage = async (imagePath) => {
  try {
    const storageRef = ref(storage, imagePath);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
  }
};

export const uploadMultipleImages = async (files, path = 'products') => {
  const uploadPromises = Array.from(files).map(file => uploadImage(file, path));
  return Promise.all(uploadPromises);
};
