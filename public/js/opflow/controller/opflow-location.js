/**
 * /location-administration.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'select2',
    'opflow/model/internal',
    'text!opflow/view/opflow-location/app-content-header.html'
], function ($, hbr, lodash, select2, internal, headerTemplate) {

    var _providers;
    var compiledHeaderTemplate = hbr.compile(headerTemplate);

    var init = function () {

        $('.admin-div').on('click', '.stage-location-btn', initializeLocation);

        // Populate the page with data
        refreshPage();
    };

    /**
     * Set up initial page properties
     */
    var refreshPage = function () {
        internal.getSetup(function (data) {
            var context = {
                Providers: data
            };

            $('.admin-div').html(compiledHeaderTemplate(context));
        });
    };

    var initializeLocation = function () {
        var locationId = $(this).data('location-id');

        var proceed = confirm('This will load baseline data into this location.  Proceed?');
        if (!proceed)
            return;

        internal.initializeLocation(locationId, function (data) {
            alert('Location staged successfully');
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});