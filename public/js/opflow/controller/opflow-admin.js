/**
 * /administration.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'opflow/model/internal',
    'text!opflow/view/opflow-admin/app-content-header.html'
], function ($, hbr, lodash, internal, headerTemplate) {

    var importTypes;
    var compiledHeaderTemplate = hbr.compile(headerTemplate);

    var init = function () {

        // Event handler for import type change
        $('.main-content-row').on('change', '.import-data-type', updateLocation);

        // Populate the page with data
        refreshPage();
    };

    /**
     * Set up initial page properties
     */
    var refreshPage = function() {
        internal.getSetup(function(data) {
            $('.admin-div').html(compiledHeaderTemplate(data));
        });
    };

    var updateLocation = function() {
        var $importTypeSelect = $('select.import-data-type');
        var importId = parseInt($importTypeSelect.val());

        var importType = _.find(importTypes, { ImportID: importId });

        $('.import-type-comments').text(importType.Comments);

        internal.setLocation(locationId, function(data) {
            alert('Please sign out to refresh user info');
        });
    };
    
    // Initialize the page.
    init();

    // Public API
    return {};
});