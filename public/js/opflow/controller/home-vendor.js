/**
* /home.html page.
*/
define(['jquery',
    'handlebars',
    'lodash',
    'opflow/model/home',
    'text!opflow/view/home/vendor-link-template.html',
    'text!opflow/view/home/vendor-modal-template.html'],
    function (
        $,
        hbr,
        lodash,
        home,
        vendorLinkTemplate,
        vendorModalTemplate
    ) {

        var compiledVendor = hbr.compile(vendorLinkTemplate);
        var compiledModalTemplate = hbr.compile(vendorModalTemplate);

        var init = function () {
            initPage();
        };

        var initPage = function () {
            if (OpFlow.AuthorizedUser.IsVendorRep == null) {
                setTimeout(initPage, 250);
                return;
            }

            $('#link-pnl').on('click', '.vendor-redirect', vendorRedirect);
            $('#link-pnl').on('click', '.vendor-assign', selectSurgeonOpp);
            $('#modal-pnl').on('click', '#save-surgeon-btn', assignSurgeonOpp);

            // vendor has special view
            if (OpFlow.AuthorizedUser.IsVendorRep) {
                $('#please-wait-modal').modal('show');
                home.getVendorPortal(function (data) {
                    $('#please-wait-modal').modal('hide');
                    $('#link-pnl').html(compiledVendor(data));
                    $('#modal-pnl').html(compiledModalTemplate(data));

                    $('.select2').select2({ width: '400px' });
                });
            }
        };

        var vendorRedirect = function (e) {
            e.preventDefault();

            var url = $(this).data('href');
            var locationId = $(this).closest('.location-links').data('location');
            var locationName = $(this).closest('.location-links').data('name');

            home.updateVendorLocation(locationId, function (data) {
                OpFlow.AuthorizedUser.LocationName = locationName;
                localStorage.current_user = JSON.stringify(OpFlow.AuthorizedUser);

                window.location.href = url;
            });
        };

        var selectSurgeonOpp = function (e) {
            e.preventDefault();

            $('#vendor-opp-modal').modal('show');
        };

        var assignSurgeonOpp = function (e) {
            e.preventDefault();

            var profileId = $('#select-opp-profile').val();
            var surgeonId = $('#select-opp-surgeon').val();

            if (profileId == '' || surgeonId == null || surgeonId.length == 0) {
                alert('Please select profile and surgeon');
                return;
            }

            $('#select-opp-profile').val('').trigger('change');
            $('#select-opp-surgeon').val(null).trigger('change');

            $('#vendor-opp-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            home.assignSurgeonOpp(profileId, surgeonId, function (data) {
                $('#please-wait-modal').modal('hide');
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
    });