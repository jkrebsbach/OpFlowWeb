/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
    'text!opflow/view/search/app-content-header.html',
    'text!opflow/view/search/list.html'
], function($, hbr, headerTeamplate, listTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTeamplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader);

        var compiledListTemplate = hbr.compile(listTemplate);
        $('#search-list-target').html(compiledListTemplate);

    };

    // Initialize the page.
    init();

    // Public API
    return {};
});