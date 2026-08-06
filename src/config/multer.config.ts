import { diskStorage } from 'multer';
import { extname } from 'path';

export const multerOptions = (folderName: string) => ({
  storage: diskStorage({
    destination: `./uploads/${folderName}`,

    filename: (_req, file, cb) => {
      const uniqueName = `${Date.now()}${extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
});
