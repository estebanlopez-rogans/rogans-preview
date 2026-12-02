$(document).ready(function() {
  if($('.owl-notes-banner').length > 0) {
    $('.owl-notes-banner').owlCarousel({
      loop: false,
      margin: 12,
      nav: false,
      dots: false,
      rewind: true,
      autoplay: true,
      autoplayTimeout: 5000,
      autoplayHoverPause: true,
      smartSpeed: 450,
      responsive: {
        0: {
          items: 1
        },
        768: {
          items: 2
        },
      }
    });
  };

  if($('.owl-specialists').length > 0) {
    $('.owl-specialists').owlCarousel({
      loop: false,
      nav: false,
      dots: true,
      rewind: true,
      autoplay: false,
      autoplayTimeout: 5000,
      autoplayHoverPause: true,
      responsive: {
        0: {
          items: 1
        },
        768: {
          items: 2
        },
        1280: {
          items: 3
        }
      }
    });
  };

  if($('.accordion').length > 0) {
    var btnAccordion = $('.accordion > .item-accordion > button');

    $(btnAccordion).click(function() {
      $(this).parent('.item-accordion').siblings('.item-accordion').removeClass('active');
      $(this).parent('.item-accordion').toggleClass('active');
    });
  };

  // Custom Select con Imágenes (Banderas)
  if($('.custom-select-image').length) {
    $('.custom-select-image').each(function() {
      const $selectContainer = $(this);
      const $button = $selectContainer.find('.custom-select-image-button');
      const $dropdown = $selectContainer.find('.custom-select-image-dropdown');
      const $options = $selectContainer.find('.custom-select-image-option');
      const $placeholder = $selectContainer.find('.custom-select-image-placeholder');
      const $selected = $selectContainer.find('.custom-select-image-selected');
      const $selectedImage = $selectContainer.find('.custom-select-image-flag');
      const $selectedText = $selectContainer.find('.custom-select-image-text');
      const $arrow = $selectContainer.find('.custom-select-image-arrow');

      // Obtener orientación del dropdown (up o down, por defecto down)
      const dropdownPosition = $selectContainer.data('dropdown-position') || 'down';
      
      // Aplicar clases según la orientación
      if(dropdownPosition === 'up') {
        $dropdown.removeClass('top-full mt-2').addClass('bottom-full mb-2');
      } else {
        $dropdown.removeClass('bottom-full mb-2').addClass('top-full mt-2');
      }

      // Seleccionar primer elemento por defecto
      const $firstOption = $options.first();
      if($firstOption.length && !$selectedImage.attr('src')) {
        const firstValue = $firstOption.data('value');
        const firstFlag = $firstOption.data('flag');
        const firstName = $firstOption.data('name');

        // Marcar radio button
        $firstOption.find('input[type="radio"]').prop('checked', true);
        $firstOption.addClass('bg-blue-50 text-white');

        // Actualizar display
        $selectedImage.attr('src', firstFlag).attr('alt', firstName);
        $selectedText.text(firstName);
        $placeholder.addClass('hidden');
        $selected.removeClass('hidden').addClass('flex');

        // Trigger custom event
        $selectContainer.trigger('customSelectImageSelected', [firstValue, firstFlag, firstName]);
      }

      // Toggle dropdown
      $button.on('click', function(e) {
        e.stopPropagation();
        const isOpen = !$dropdown.hasClass('hidden');
        
        // Cerrar otros selects abiertos
        $('.custom-select-image-dropdown').not($dropdown).addClass('hidden');
        $('.custom-select-image-arrow').not($arrow).removeClass('rotate-180');
        $('.custom-select-image-button').not($button).attr('aria-expanded', 'false');
        
        if(!isOpen) {
          $dropdown.removeClass('hidden');
          $arrow.addClass('rotate-180');
          $button.attr('aria-expanded', 'true');
        } else {
          $dropdown.addClass('hidden');
          $arrow.removeClass('rotate-180');
          $button.attr('aria-expanded', 'false');
        }
      });

      // Seleccionar opción
      $options.on('click', function(e) {
        e.stopPropagation();
        const $option = $(this);
        const value = $option.data('value');
        const flag = $option.data('flag');
        const name = $option.data('name');

        // Desmarcar otros radio buttons en el mismo grupo
        $selectContainer.find('input[type="radio"]').prop('checked', false);
        
        // Marcar radio button seleccionado
        $option.find('input[type="radio"]').prop('checked', true);

        // Remover estado activo de otras opciones
        $options.removeClass('bg-blue-50 text-white');
        
        // Agregar estado activo a la opción seleccionada
        $option.addClass('bg-blue-50 text-white');

        // Actualizar display
        $selectedImage.attr('src', flag).attr('alt', name);
        $selectedText.text(name);
        $placeholder.addClass('hidden');
        $selected.removeClass('hidden').addClass('flex');

        // Cerrar dropdown
        $dropdown.addClass('hidden');
        $arrow.removeClass('rotate-180');
        $button.attr('aria-expanded', 'false');

        // Trigger custom event
        $selectContainer.trigger('customSelectImageSelected', [value, flag, name]);
      });

      // Cerrar al hacer click fuera
      $(document).on('click.customSelectImage', function(e) {
        if(!$(e.target).closest('.custom-select-image').length) {
          $('.custom-select-image-dropdown').addClass('hidden');
          $('.custom-select-image-arrow').removeClass('rotate-180');
          $('.custom-select-image-button').attr('aria-expanded', 'false');
        }
      });

      // Cerrar con ESC
      $(document).on('keydown.customSelectImage', function(e) {
        if(e.key === 'Escape' && !$dropdown.hasClass('hidden')) {
          $dropdown.addClass('hidden');
          $arrow.removeClass('rotate-180');
          $button.attr('aria-expanded', 'false');
        }
      });
    });
  };
});