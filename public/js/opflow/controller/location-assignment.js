/**
 * /useradmin.html page.
 */
define(['jquery',
    'handlebars',
    'moment',
    'datepicker',
    'opflow/model/users',
    'text!opflow/view/location-assignment/list.html'],
    function ($, hbr, moment, datepicker, users, listTemplate) {



        /**
         * Initialize the page.
         * @return void
         */

        var init = function () {
            $('.action-buttons-table').on("click", '#save-button', saveAssignment);
            $('#search-list-target').on("change", '#filter-provider', filterProvider);

            refreshPage();
        };

        var refreshPage = function () {
            $('#please-wait-modal').modal('show');
            users.locationAssignment(OpFlow.AuthorizedUser.UserID, function (data) {
                $('#please-wait-modal').modal('hide');

                var compiledListTemplate = hbr.compile(listTemplate);

                // Insert the compiled app-header-template into the DOM.
                $('#search-list-target').html(compiledListTemplate(data));
            });
        };

        var filterProvider = function () {
            var providerId = $('#filter-provider').val();


            $.each($('.location-row'), function (idx, dom) {
                var $row = $(dom);
                if (providerId == '' || $row.data('provider-id') == providerId) {
                    $row.show();
                } else {
                    $row.hide();
                }
            });
        };

        var saveAssignment = function (e) {
            e.preventDefault();

            var locations = new Array();
            $.each($('.location-row'), function (idx, dom) {
                var $row = $(dom);
                if ($row.find('.location-toggle').is(':checked')) {
                    locations.push($row.data('item-id'));
                }
            });

            if (locations.length == 0) {
                alert('No locations selected');
                return;
            }

            $('#please-wait-modal').modal('show');
            users.updateLocationAssignment(OpFlow.AuthorizedUser.UserID, locations, function (data) {
                refreshPage();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });