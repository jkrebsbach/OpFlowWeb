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

        $('.admin-div').on('click', '.stage-location-btn', setupLocation);

        // Populate the page with data
        refreshPage();
    };

    /**
     * Set up initial page properties
     */
    var refreshPage = function () {
        internal.getSetup(function (data) {
            _providers = data;

            var provider = _.find(data, { ProviderID: OpFlow.AuthorizedUser.ProviderID });
            var context = {
                Providers: data,
                Locations: provider.Locations
            };

            $('.admin-div').html(compiledHeaderTemplate(context));
        });
    };

    var setupLocation = function () {
        var providerId = $('#assign-provider').val();
        var locationId = $('#assign-location').val();

        internal.setupLocation(providerId, locationId, function (data) {
            alert('Location staged successfully');
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});