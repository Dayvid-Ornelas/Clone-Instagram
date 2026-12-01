/**
 * imageUtils.js
 * Utilitários para lidar com imagens do lado do cliente.
 *
 * O Firebase Storage está bloqueado (HTTP 402) neste projeto, portanto
 * imagens de posts e stories são guardadas como data URLs (base64) no
 * Firestore. Antes de guardar, comprimimos a imagem num <canvas> para
 * reduzir o tamanho do documento.
 */

/**
 * Comprime um arquivo de imagem e devolve uma data URL JPEG.
 *
 * @param {File} file Arquivo selecionado pelo usuário.
 * @param {number} [maxSide=900] Maior lado da imagem, em pixels.
 * @param {number} [quality=0.7] Qualidade do JPEG (0 a 1).
 * @returns {Promise<string>} Data URL `data:image/jpeg;base64,...`
 */
export function compressImage(file, maxSide = 900, quality = 0.7) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('Nenhum arquivo selecionado.'));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Falha ao ler o arquivo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido.'));
      img.onload = () => {
        let { width, height } = img;

        if (width > height && width > maxSide) {
          height = Math.round((height * maxSide) / width);
          width = maxSide;
        } else if (height >= width && height > maxSide) {
          width = Math.round((width * maxSide) / height);
          height = maxSide;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        // Fundo branco evita fundo preto em PNGs com transparência.
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}
