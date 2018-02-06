/**
 * /card-list.html page.
 */
define(['jquery', 'opflow/model/cards', 'handlebars', 'text!opflow/view/card-list/app-content-header.html'], function($, cards, hbr, template) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});