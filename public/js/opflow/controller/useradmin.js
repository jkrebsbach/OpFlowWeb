/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'opflow/model/search',
        'opflow/model/surgery',
        'opflow/model/users',
        'opflow/model/room', 
        'opflow/model/specialty', 
        'moment',
        'datepicker',
        'text!opflow/view/useradmin/app-content-header.html', 
        'text!opflow/view/useradmin/list.html' ], 
    function($, hbr, search, surgery, users, room, specialty, moment, datepicker, template, listTemplate) {
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(template);
        var context = { opflow: OpFlow };
        var compiledListTemplate = hbr.compile(listTemplate);

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));
        $('#search-list-target').html(compiledListTemplate);

    }


    // Initialize the page.
    init();

    // Public API
    return {};
});