import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { NgxSpinnerService } from 'ngx-spinner';

@Injectable({
  providedIn: 'root'
})
export class PdfService {

  constructor(private spinner: NgxSpinnerService) { }

  async downloadPDF(options: {
    elementId: string;
    fileName?: string;
    scale?: number;
    quality?: number;
    pdfModeClass?: string;
  }) {

    this.spinner.show();

    const {
      elementId,
      fileName = 'document.pdf',
      scale = 1,
      quality = 1,
      pdfModeClass = 'pdf-mode'
    } = options;
  
    const element = document.getElementById(elementId);
  
    if (!element) {
      console.error(`Element with id ${elementId} not found`);
      return;
    }
  
    element.classList.add(pdfModeClass);
    const originalPaddingTop = element.style.paddingTop;
    const originalPaddingLeft = element.style.paddingLeft;
    const originalPaddingRight = element.style.paddingRight;
    try {

      // fixed paddings
      element.style.paddingTop = '40px';
      element.style.paddingLeft = '25px';
      element.style.paddingRight = '25px';
    
      const canvas = await html2canvas(element, { scale });
    
      element.style.paddingTop = originalPaddingTop;
      element.style.paddingLeft = originalPaddingLeft;
      element.style.paddingRight = originalPaddingRight;
      element.classList.remove(pdfModeClass);
    
      const imgData = canvas.toDataURL('image/jpeg', quality);
      const pdf = new jsPDF('p', 'mm', 'a4');
    
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
    
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
    
      let heightLeft = imgHeight;
      let position = 0;
    
      pdf.addImage(imgData, 'JPEG', 0, position , imgWidth, imgHeight);
      heightLeft -= pdfHeight;
    
      while (heightLeft > 0) {
        position -= pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
    
      pdf.save(fileName);

      this.spinner.hide();
    } catch (error) {
      this.spinner.hide();
      element.style.paddingTop = originalPaddingTop;
      element.style.paddingLeft = originalPaddingLeft;
      element.style.paddingRight = originalPaddingRight;
      element.classList.remove(pdfModeClass);
    }
    
  }
  
}
